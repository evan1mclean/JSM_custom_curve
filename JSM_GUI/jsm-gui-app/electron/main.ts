import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { autoUpdater } from 'electron-updater'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs/promises'
import * as dgram from 'node:dgram'
import { execFile, spawn, ChildProcess } from 'node:child_process'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
const APP_ROOT = app.isPackaged ? app.getAppPath() : path.join(__dirname, '..')
process.env.APP_ROOT = APP_ROOT

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST
const DATA_DIR = app.getPath('userData')
const BACKEND_FILE = path.join(DATA_DIR, 'backend.json')

let win: BrowserWindow | null
let telemetrySocket: dgram.Socket | null = null
let latestTelemetryPacket: Record<string, unknown> | null = null

// A telemetry packet older than this is treated as stale (JSM stopped or paused).
const TELEMETRY_STALE_MS = 2500

function isFreshTelemetry(packet: Record<string, unknown> | null): boolean {
  if (!packet) return false
  const ts = typeof packet.ts === 'number' ? packet.ts : null
  if (!ts || ts < 1e12) return true // unknown/relative timestamps: do not judge
  return Date.now() - ts < TELEMETRY_STALE_MS
}
let jsmProcess: ChildProcess | null = null
let calibrationTimer: NodeJS.Timeout | null = null
let calibrationSecondsSetting = 5
let pendingUpdateVersion: string | null = null
let updateReadyToInstall = false

type BackendChoice = 'SDL' | 'legacy'
const TELEMETRY_PORT = 8974
let backendChoice: BackendChoice = 'SDL'
let BIN_DIR = app.isPackaged ? path.join(process.resourcesPath, 'bin', backendChoice) : path.join(APP_ROOT, 'bin', backendChoice)
let STARTUP_FILE = path.join(BIN_DIR, 'OnStartUp.txt')
const STARTUP_COMMAND = 'OnStartUp.txt'
let JSM_EXECUTABLE = path.join(BIN_DIR, process.platform === 'win32' ? 'JoyShockMapper.exe' : 'JoyShockMapper')
let CONSOLE_INJECTOR = path.join(BIN_DIR, process.platform === 'win32' ? 'jsm-console-injector.exe' : 'jsm-console-injector')
const LOG_FILE = path.join(DATA_DIR, 'jsm-gui.log')
const WINDOW_STATE_FILE = path.join(DATA_DIR, 'window-state.json')

const PROFILE_LIBRARY_DIR = app.isPackaged
  ? path.join(process.resourcesPath, 'bin', 'profiles-library')
  : path.join(APP_ROOT, 'bin', 'profiles-library')
const CALIBRATION_DIR = app.isPackaged
  ? path.join(process.resourcesPath, 'bin', 'GyroConfigs')
  : path.join(APP_ROOT, 'bin', 'GyroConfigs')
const DEFAULT_PROFILE_NAME = 'Profile 1'
const PROFILE_LIBRARY_RELATIVE = path.posix.join('..', 'profiles-library')
const DEFAULT_PROFILE_RELATIVE = `${PROFILE_LIBRARY_RELATIVE}/${DEFAULT_PROFILE_NAME}.txt`
const PROFILE_TEMPLATE_LINES = ['RESET_MAPPINGS', 'TELEMETRY_ENABLED = ON', 'TELEMETRY_PORT = 8974']
const getStartupHeaderLines = () => [
  'TELEMETRY_ENABLED = ON',
  'TELEMETRY_PORT = 8974',
  'RESTART_GYRO_CALIBRATION',
  `SLEEP ${calibrationSecondsSetting}`,
  'FINISH_GYRO_CALIBRATION',
]

async function writeLog(message: string) {
  const line = `[${new Date().toISOString()}] ${message}\n`
  try {
    await fs.appendFile(LOG_FILE, line, 'utf8')
  } catch (err) {
    console.error('Failed to write log entry', err)
  }
}

async function ensureFileExists(filePath: string, defaultContent = '') {
  try {
    await fs.access(filePath)
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true })
    await fs.writeFile(filePath, defaultContent, 'utf8')
  }
}

async function ensureRequiredFiles() {
  await fs.mkdir(BIN_DIR, { recursive: true })
  await ensureLibraryDir()
  await ensureActiveProfileExists()
}

async function loadBackendChoice() {
  try {
    const raw = await fs.readFile(BACKEND_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    if (parsed === 'SDL' || parsed === 'legacy') {
      backendChoice = parsed
    }
  } catch {
    backendChoice = 'SDL'
  }
  BIN_DIR = app.isPackaged ? path.join(process.resourcesPath, 'bin', backendChoice) : path.join(APP_ROOT, 'bin', backendChoice)
  STARTUP_FILE = path.join(BIN_DIR, 'OnStartUp.txt')
  JSM_EXECUTABLE = path.join(BIN_DIR, process.platform === 'win32' ? 'JoyShockMapper.exe' : 'JoyShockMapper')
  CONSOLE_INJECTOR = path.join(BIN_DIR, process.platform === 'win32' ? 'jsm-console-injector.exe' : 'jsm-console-injector')
}

async function saveBackendChoice(choice: BackendChoice) {
  backendChoice = choice
  await fs.mkdir(path.dirname(BACKEND_FILE), { recursive: true })
  await fs.writeFile(BACKEND_FILE, JSON.stringify(choice), 'utf8')
  BIN_DIR = app.isPackaged ? path.join(process.resourcesPath, 'bin', backendChoice) : path.join(APP_ROOT, 'bin', backendChoice)
  STARTUP_FILE = path.join(BIN_DIR, 'OnStartUp.txt')
  JSM_EXECUTABLE = path.join(BIN_DIR, process.platform === 'win32' ? 'JoyShockMapper.exe' : 'JoyShockMapper')
  CONSOLE_INJECTOR = path.join(BIN_DIR, process.platform === 'win32' ? 'jsm-console-injector.exe' : 'jsm-console-injector')
}

async function ensureLibraryDir() {
  await fs.mkdir(PROFILE_LIBRARY_DIR, { recursive: true })
}

const sanitizeProfileName = (rawName: string) => {
  const trimmed = rawName?.trim() ?? ''
  // Allow letters, numbers, spaces, dashes/underscores, parentheses, apostrophes, commas, and periods.
  const cleaned = trimmed.replace(/[^a-zA-Z0-9-_.(),' ]/g, '').substring(0, 80)
  const withoutTrailing = cleaned.replace(/[. ]+$/g, '')
  return withoutTrailing.length > 0 ? withoutTrailing : 'Profile'
}

const relativeProfilePathFromName = (name: string) => `${PROFILE_LIBRARY_RELATIVE}/${name}.txt`
const absoluteProfilePath = (relativePath: string) => {
  const normalized = relativePath.replace(/\\/g, '/')
  const stripped = normalized.replace(/^(\.\.\/)?profiles-library\//, '')
  return path.join(PROFILE_LIBRARY_DIR, stripped.replace(/\//g, path.sep))
}

async function generateUniqueProfileName(preferred?: string) {
  const existing = await listLibraryProfiles()
  const used = new Set(existing.map(name => name.toLowerCase()))
  let base = sanitizeProfileName(preferred ?? DEFAULT_PROFILE_NAME)
  if (!base) {
    base = DEFAULT_PROFILE_NAME
  }

  const match = base.match(/^(.*?)(\d+)$/)
  let prefix: string
  let counter: number

  if (match) {
    prefix = match[1].trim() || DEFAULT_PROFILE_NAME.replace(/\d+$/, '').trim()
    counter = parseInt(match[2], 10)
  } else {
    prefix = base.trim()
    counter = 1
  }

  let candidate = base
  while (used.has(candidate.toLowerCase())) {
    counter += 1
    candidate = `${prefix} ${counter}`.trim()
  }
  return candidate
}

async function generateCopyProfileName(baseName: string) {
  const existing = await listLibraryProfiles()
  const used = new Set(existing.map(name => name.toLowerCase()))
  const safeBase = sanitizeProfileName(baseName)
  const match = safeBase.match(/^(.*?)(?:\s*\((\d+)\))?$/)
  const root = (match?.[1]?.trim() || safeBase || DEFAULT_PROFILE_NAME).trim() || DEFAULT_PROFILE_NAME
  let counter = match?.[2] ? parseInt(match[2], 10) : 0
  let candidate = counter > 0 ? `${root} (${counter})` : root
  while (used.has(candidate.toLowerCase())) {
    counter += 1
    candidate = `${root} (${counter})`
  }
  return candidate
}

async function getStartupProfilePath() {
  try {
    const data = await fs.readFile(STARTUP_FILE, 'utf8')
    const lines = data.split(/\r?\n/).map(line => line.trim())
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const line = lines[i]
      if (line && line.toLowerCase().endsWith('.txt')) {
        return line
      }
    }
  } catch (err) {
    console.error('Failed to read startup profile path', err)
  }
  return null
}

async function setStartupProfilePath(relativePath: string) {
  try {
    await writeStartupFile(relativePath)
  } catch (err) {
    console.error('Failed to update startup profile path', err)
    throw err
  }
}

async function ensureStartupCalibrationBlock() {
  let relative = await getStartupProfilePath()
  if (relative) {
    try {
      await fs.access(absoluteProfilePath(relative))
    } catch {
      relative = null
    }
  }
  if (!relative) {
    relative = DEFAULT_PROFILE_RELATIVE
  }
  await writeStartupFile(relative)
  return relative
}

async function ensureActiveProfileExists() {
  const relative = await ensureStartupCalibrationBlock()
  await ensureFileExists(absoluteProfilePath(relative), `${PROFILE_TEMPLATE_LINES.join('\n')}\n`)
  return relative
}

const libraryProfilePath = (name: string) => path.join(PROFILE_LIBRARY_DIR, `${name}.txt`)

async function writeStartupFile(profileRelativePath: string) {
  const data = [...getStartupHeaderLines(), profileRelativePath].join('\n') + '\n'
  await fs.writeFile(STARTUP_FILE, data, 'utf8')
}

async function listLibraryProfiles() {
  await ensureLibraryDir()
  const files = await fs.readdir(PROFILE_LIBRARY_DIR).catch(() => [])
  return files
    .filter(file => file.toLowerCase().endsWith('.txt'))
    .map(file => file.replace(/\.txt$/i, ''))
    .sort((a, b) => a.localeCompare(b))
}

async function saveLibraryProfile(name: string, content: string) {
  await ensureLibraryDir()
  const safeName = sanitizeProfileName(name)
  await fs.writeFile(libraryProfilePath(safeName), content ?? '', 'utf8')
  return safeName
}

async function loadLibraryProfile(name: string) {
  await ensureLibraryDir()
  const safeName = sanitizeProfileName(name)
  return fs.readFile(libraryProfilePath(safeName), 'utf8')
}

async function deleteLibraryProfile(name: string) {
  await ensureLibraryDir()
  const safeName = sanitizeProfileName(name)
  const relative = relativeProfilePathFromName(safeName)
  const absolute = absoluteProfilePath(relative)
  await fs.unlink(absolute).catch(() => {})
  const active = await getStartupProfilePath()
  if (active && active.toLowerCase() === relative.toLowerCase()) {
    const remaining = await listLibraryProfiles()
    if (remaining.length > 0) {
      const fallbackName = remaining[0]
      const fallback = relativeProfilePathFromName(fallbackName)
      await setStartupProfilePath(fallback)
      const fallbackContent = await fs.readFile(absoluteProfilePath(fallback), 'utf8')
      return { name: fallbackName, path: fallback, content: fallbackContent }
    } else {
      await setStartupProfilePath(DEFAULT_PROFILE_RELATIVE)
      await ensureFileExists(absoluteProfilePath(DEFAULT_PROFILE_RELATIVE), '')
      return { name: DEFAULT_PROFILE_NAME, path: DEFAULT_PROFILE_RELATIVE, content: '' }
    }
  }
  return null
}

async function loadCalibrationSecondsFromStartup() {
  try {
    const data = await fs.readFile(STARTUP_FILE, 'utf8')
    const match = data.match(/SLEEP\s+(\d+)/i)
    if (match) {
      const value = parseInt(match[1], 10)
      if (Number.isFinite(value) && value >= 0) {
        calibrationSecondsSetting = value
        return
      }
    }
  } catch {
    // ignore
  }
  calibrationSecondsSetting = 5
}

async function writeCalibrationSecondsToStartup(seconds: number) {
  const safe = Math.max(0, Math.round(seconds))
  calibrationSecondsSetting = safe
  try {
    let data = await fs.readFile(STARTUP_FILE, 'utf8')
    if (/SLEEP\s+\d+/i.test(data)) {
      data = data.replace(/SLEEP\s+\d+/i, `SLEEP ${safe}`)
    } else if (/RESTART_GYRO_CALIBRATION/i.test(data)) {
      data = data.replace(/RESTART_GYRO_CALIBRATION/i, match => `${match}\nSLEEP ${safe}`)
    } else if (/FINISH_GYRO_CALIBRATION/i.test(data)) {
      data = data.replace(/FINISH_GYRO_CALIBRATION/i, match => `SLEEP ${safe}\n${match}`)
    } else {
      data += `\nSLEEP ${safe}\nFINISH_GYRO_CALIBRATION`
    }
    await fs.writeFile(STARTUP_FILE, data, 'utf8')
  } catch (err) {
    console.error('Failed to update calibration seconds', err)
    throw err
  }
}

async function loadWindowState() {
  try {
    const contents = await fs.readFile(WINDOW_STATE_FILE, 'utf8')
    const parsed = JSON.parse(contents)
    if (typeof parsed === 'object' && parsed !== null) {
      return {
        width: typeof parsed.width === 'number' ? parsed.width : undefined,
        height: typeof parsed.height === 'number' ? parsed.height : undefined,
        x: typeof parsed.x === 'number' ? parsed.x : undefined,
        y: typeof parsed.y === 'number' ? parsed.y : undefined,
      }
    }
  } catch {
    // ignore
  }
  return {}
}

async function saveWindowState(bounds: Electron.Rectangle) {
  try {
    await fs.writeFile(WINDOW_STATE_FILE, JSON.stringify(bounds), 'utf8')
  } catch (err) {
    console.error('Failed to persist window bounds', err)
  }
}

function startTelemetryListener() {
  if (telemetrySocket) {
    return
  }
  telemetrySocket = dgram.createSocket('udp4')
  telemetrySocket.on('error', err => {
    console.warn('[telemetry] socket error', err)
  })
  telemetrySocket.on('message', msg => {
    try {
      latestTelemetryPacket = JSON.parse(msg.toString('utf8'))
      if (win && !win.isDestroyed()) {
        win.webContents.send('telemetry-sample', latestTelemetryPacket)
      }
    } catch (err) {
      console.warn('[telemetry] failed to parse payload', err)
    }
  })
  telemetrySocket.bind(TELEMETRY_PORT, '127.0.0.1', () => {
    console.log(`[telemetry] listening on udp://127.0.0.1:${TELEMETRY_PORT}`)
  })
}

function broadcastCalibrationStatus(calibrating: boolean, seconds?: number) {
  if (win && !win.isDestroyed()) {
    win.webContents.send('calibration-status', { calibrating, seconds })
  }
}

function startCalibrationCountdown(seconds: number) {
  if (calibrationTimer) {
    clearInterval(calibrationTimer)
    calibrationTimer = null
  }
  if (seconds <= 0) {
    broadcastCalibrationStatus(false)
    return
  }
  let remaining = seconds
  broadcastCalibrationStatus(true, remaining)
  calibrationTimer = setInterval(() => {
    remaining -= 1
    if (remaining > 0) {
      broadcastCalibrationStatus(true, remaining)
    } else {
      clearInterval(calibrationTimer!)
      calibrationTimer = null
      broadcastCalibrationStatus(false)
    }
  }, 1000)
}

function stopTelemetryListener() {
  if (telemetrySocket) {
    telemetrySocket.close()
    telemetrySocket = null
  }
}

async function tryInjectConsoleCommand(command: string) {
  if (process.platform !== 'win32') {
    return false
  }
  if (!jsmProcess || !jsmProcess.pid) {
    return false
  }
  try {
    await fs.access(CONSOLE_INJECTOR)
  } catch {
    await writeLog('Console injector executable not found; cannot inject command.')
    return false
  }

  return new Promise<boolean>(resolve => {
    const injector = spawn(CONSOLE_INJECTOR, [String(jsmProcess!.pid), command], {
      cwd: BIN_DIR,
      windowsHide: true,
      stdio: 'ignore',
    })
    injector.once('error', async err => {
      await writeLog(`Console injector failed to start: ${String(err)}`)
      resolve(false)
    })
    injector.once('exit', async code => {
      if (code === 0) {
        resolve(true)
      } else {
        await writeLog(`Console injector exited with code ${code}`)
        resolve(false)
      }
    })
  })
}

// Mirrors windowsSensitivityMappings in JoyShockMapper/src/win32/InputHelpers.cpp.
// Index = MouseSensitivity registry value (1-20), the same value JSM's
// getMouseSpeed() receives from SPI_GETMOUSESPEED. Index 0 is unused.
const WINDOWS_SENSITIVITY_MULTIPLIERS = [
  0, 1 / 32, 1 / 16, 1 / 8, 2 / 8, 3 / 8, 4 / 8, 5 / 8, 6 / 8, 7 / 8,
  1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5,
] as const

function readWindowsMouseSpeed(): Promise<{ registryValue: number; multiplier: number } | null> {
  if (process.platform !== 'win32') {
    return Promise.resolve(null)
  }
  return new Promise(resolve => {
    execFile(
      'reg',
      ['query', 'HKCU\\Control Panel\\Mouse', '/v', 'MouseSensitivity'],
      { windowsHide: true },
      (err, stdout) => {
        if (err) {
          resolve(null)
          return
        }
        const match = stdout.match(/MouseSensitivity\s+REG_SZ\s+(\d+)/i)
        if (!match) {
          resolve(null)
          return
        }
        const registryValue = Number(match[1])
        if (!Number.isInteger(registryValue) || registryValue < 1 || registryValue > 20) {
          resolve(null)
          return
        }
        resolve({ registryValue, multiplier: WINDOWS_SENSITIVITY_MULTIPLIERS[registryValue] })
      },
    )
  })
}

async function runConsoleCommandWithOutput(command: string) {
  if (process.platform !== 'win32') {
    return { success: false, output: '' }
  }
  if (!jsmProcess || !jsmProcess.pid) {
    return { success: false, output: '' }
  }
  try {
    await fs.access(CONSOLE_INJECTOR)
  } catch {
    await writeLog('Console injector executable not found; cannot inject command for capture.')
    return { success: false, output: '' }
  }
  return new Promise<{ success: boolean; output: string }>(resolve => {
    const injector = spawn(CONSOLE_INJECTOR, [String(jsmProcess!.pid), command, '--capture'], {
      cwd: BIN_DIR,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let output = ''
    injector.stdout?.on('data', chunk => {
      output += chunk.toString()
    })
    injector.stderr?.on('data', chunk => {
      output += chunk.toString()
    })
    injector.once('error', async err => {
      await writeLog(`Console injector failed to start: ${String(err)}`)
      resolve({ success: false, output })
    })
    injector.once('exit', async code => {
      if (code === 0) {
        resolve({ success: true, output })
      } else {
        await writeLog(`Console injector exited with code ${code}`)
        resolve({ success: false, output })
      }
    })
  })
}

function launchJoyShockMapper(calibrationSeconds = 5) {
  if (jsmProcess) {
    return Promise.resolve()
  }
  return new Promise<void>((resolve, reject) => {
    try {
      const proc = spawn(JSM_EXECUTABLE, [], {
        cwd: BIN_DIR,
        windowsHide: true,
        stdio: ['pipe', 'ignore', 'ignore'],
      })
      jsmProcess = proc
      proc.once('error', err => {
        if (proc === jsmProcess) {
          jsmProcess = null
        }
        reject(err)
      })
      proc.once('spawn', () => {
        resolve()
      })
      proc.once('exit', () => {
        if (proc === jsmProcess) {
          jsmProcess = null
        }
        if (win && !win.isDestroyed()) {
          win.webContents.send('jsm-exited', '')
        }
      })
      if (calibrationSeconds > 0) {
        startCalibrationCountdown(calibrationSeconds)
      } else {
        broadcastCalibrationStatus(false)
      }

      if (win) {
        setTimeout(() => {
          if (!win) return
          if (win.isMinimized()) {
            win.restore()
          }
          win.focus()
        }, 500)
      }
    } catch (err) {
      jsmProcess = null
      reject(err)
    }
  })
}

function terminateJoyShockMapper() {
  if (!jsmProcess) {
    broadcastCalibrationStatus(false)
    return Promise.resolve()
  }
  return new Promise<void>(resolve => {
    const proc = jsmProcess!
    const cleanup = () => {
      if (proc === jsmProcess) {
        jsmProcess = null
      }
      if (calibrationTimer) {
        clearInterval(calibrationTimer)
        calibrationTimer = null
      }
      broadcastCalibrationStatus(false)
      resolve()
    }
    proc.once('exit', cleanup)
    proc.kill()
  })
}

async function createWindow() {
  const state = await loadWindowState()
  win = new BrowserWindow({
    width: state.width ?? 1200,
    height: state.height ?? 900,
    minWidth: 775,
    minHeight: 600,
    x: state.x,
    y: state.y,
    title: 'JSM Custom Curve',
    autoHideMenuBar: true,
    icon: path.join(process.env.VITE_PUBLIC, 'gyro-icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
    if (latestTelemetryPacket && isFreshTelemetry(latestTelemetryPacket)) {
      win?.webContents.send('telemetry-sample', latestTelemetryPacket)
    }
    if (pendingUpdateVersion) {
      win?.webContents.send('update-available', pendingUpdateVersion)
    }
    if (updateReadyToInstall) {
      win?.webContents.send('update-downloaded')
    }
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }

  win.on('close', () => {
    if (!win) {
      return
    }
    const bounds = win.getBounds()
    saveWindowState(bounds)
  })
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    terminateJoyShockMapper().finally(() => {
      app.quit()
      win = null
    })
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow().catch(err => console.error('Failed to recreate window', err))
  }
})

app.whenReady().then(async () => {
  await loadBackendChoice()
  await restoreUserDataAfterUpdate()
  await ensureRequiredFiles()
  await loadCalibrationSecondsFromStartup()
  startTelemetryListener()
  await createWindow()
  setTimeout(() => {
    launchJoyShockMapper(calibrationSecondsSetting).catch(err => console.error('Auto-launch failed', err))
  }, 500)

  autoUpdater.autoDownload = false
  autoUpdater.checkForUpdates().catch(err => console.error('Update check failed', err))

  autoUpdater.on('update-available', (info) => {
    pendingUpdateVersion = info.version
    win?.webContents.send('update-available', info.version)
  })

  autoUpdater.on('download-progress', (progress) => {
    win?.webContents.send('update-download-progress', Math.floor(progress.percent))
  })

  autoUpdater.on('update-downloaded', () => {
    pendingUpdateVersion = null
    updateReadyToInstall = true
    win?.webContents.send('update-downloaded')
  })
})

app.on('will-quit', () => {
  stopTelemetryListener()
  if (jsmProcess) {
    jsmProcess.kill()
  }
})

const normalizeRelativeProfilePath = (input?: string | null) => {
  if (!input) return null
  const normalized = input.replace(/\\/g, '/')
  const allowedPrefix = normalized.startsWith(PROFILE_LIBRARY_RELATIVE + '/') || normalized.startsWith('profiles-library/')
  if (!allowedPrefix) {
    return null
  }
  if (normalized.includes('../') || normalized.includes('..\\')) {
    return null
  }
  return normalized
}

async function backupUserDataForUpdate() {
  const backupDir = path.join(DATA_DIR, 'update-backup')
  const backupProfilesDir = path.join(backupDir, 'profiles-library')
  try {
    await fs.mkdir(backupProfilesDir, { recursive: true })
    const profiles = await fs.readdir(PROFILE_LIBRARY_DIR).catch(() => [])
    for (const file of profiles) {
      if (file.toLowerCase().endsWith('.txt')) {
        await fs.copyFile(
          path.join(PROFILE_LIBRARY_DIR, file),
          path.join(backupProfilesDir, file)
        )
      }
    }
    try {
      await fs.copyFile(STARTUP_FILE, path.join(backupDir, 'OnStartUp.txt'))
    } catch {
      // OnStartUp.txt may not exist yet — not a fatal error
    }
    await writeLog('User data backed up for update')
  } catch (err) {
    await writeLog(`Failed to backup user data for update: ${String(err)}`)
    throw err
  }
}

async function restoreUserDataAfterUpdate() {
  const backupDir = path.join(DATA_DIR, 'update-backup')
  try {
    await fs.access(backupDir)
  } catch {
    return // No backup present — normal startup
  }
  try {
    const backupProfilesDir = path.join(backupDir, 'profiles-library')
    await fs.mkdir(PROFILE_LIBRARY_DIR, { recursive: true })
    const files = await fs.readdir(backupProfilesDir).catch(() => [])
    for (const file of files) {
      if (file.toLowerCase().endsWith('.txt')) {
        await fs.copyFile(
          path.join(backupProfilesDir, file),
          path.join(PROFILE_LIBRARY_DIR, file)
        )
      }
    }
    try {
      await fs.copyFile(path.join(backupDir, 'OnStartUp.txt'), STARTUP_FILE)
    } catch {
      // Backed-up OnStartUp.txt may not exist — ensureStartupCalibrationBlock will recreate it
    }
    await fs.rm(backupDir, { recursive: true, force: true })
    await writeLog('User data restored after update')
  } catch (err) {
    await writeLog(`Failed to restore user data after update: ${String(err)}`)
    // Don't throw — proceed with startup even if restore partially fails
  }
}

ipcMain.handle('open-external', (_event, url: string) => shell.openExternal(url))

ipcMain.handle('refresh-devices', async () => {
  const injected = await tryInjectConsoleCommand('RECONNECT_CONTROLLERS')
  if (!injected) {
    await writeLog('Failed to inject RECONNECT_CONTROLLERS — is JoyShockMapper running?')
    return { success: false, calibrated: false }
  }
  // Reconnecting resets JSM's gyro calibration, so re-run the same startup
  // sequence the recalibrate button uses (RESTART_GYRO_CALIBRATION / SLEEP /
  // FINISH_GYRO_CALIBRATION + reload the active profile).
  await new Promise(resolve => setTimeout(resolve, 800))
  const calibrated = await tryInjectConsoleCommand(STARTUP_COMMAND)
  if (calibrated) {
    startCalibrationCountdown(calibrationSecondsSetting)
  } else {
    await writeLog('Reconnected devices but failed to inject OnStartUp.txt for gyro recalibration.')
  }
  return { success: true, calibrated }
})

ipcMain.handle('get-os-mouse-speed', async () => {
  const reading = await readWindowsMouseSpeed()
  if (!reading) {
    return { success: false as const }
  }
  return { success: true as const, ...reading, outputFactor: 1 / reading.multiplier }
})

ipcMain.handle('open-config-folder', async () => {
  try {
    await ensureLibraryDir()
    const openError = await shell.openPath(PROFILE_LIBRARY_DIR)
    if (openError) {
      await writeLog(`Failed to open config folder (${PROFILE_LIBRARY_DIR}): ${openError}`)
      return { success: false, error: openError }
    }
    return { success: true, path: PROFILE_LIBRARY_DIR }
  } catch (err) {
    await writeLog(`Failed to open config folder: ${String(err)}`)
    return { success: false, error: String(err) }
  }
})

ipcMain.handle('download-update', () => autoUpdater.downloadUpdate())
ipcMain.handle('install-update', async () => {
  await backupUserDataForUpdate()
  autoUpdater.quitAndInstall(true, true)
})

ipcMain.handle('get-backend-choice', async () => backendChoice)

ipcMain.handle('set-backend-choice', async (_event, choice: BackendChoice) => {
  if (choice !== 'SDL' && choice !== 'legacy') {
    return { success: false, backend: backendChoice }
  }
  if (choice === backendChoice) {
    return { success: true, backend: backendChoice }
  }
  await terminateJoyShockMapper()
  await saveBackendChoice(choice)
  await ensureRequiredFiles()
  await loadCalibrationSecondsFromStartup()
  setTimeout(() => {
    launchJoyShockMapper(calibrationSecondsSetting).catch(err => console.error('Auto-launch failed after backend switch', err))
  }, 300)
  return { success: true, backend: backendChoice }
})

ipcMain.handle('apply-profile', async (_event, profileRelativePath: string | undefined, content: string) => {
  await ensureRequiredFiles()
  let relative = normalizeRelativeProfilePath(profileRelativePath)
  if (!relative) {
    relative = await ensureActiveProfileExists()
  }
  const absolute = absoluteProfilePath(relative)
  await ensureFileExists(absolute, '')
  await fs.writeFile(absolute, content ?? '', 'utf8')
  await setStartupProfilePath(relative)
  const injected = await tryInjectConsoleCommand(relative)
  if (!injected) {
    await writeLog(`Console injection unavailable; leaving ${relative} pending.`)
  }
  return { restarted: false, path: relative }
})

ipcMain.handle('get-active-profile', async () => {
  await ensureRequiredFiles()
  const relative = await ensureActiveProfileExists()
  const absolute = absoluteProfilePath(relative)
  const content = await fs.readFile(absolute, 'utf8')
  const name = path.basename(relative, path.extname(relative))
  return { path: relative, name, content }
})

ipcMain.handle('activate-library-profile', async (_event, name: string) => {
  const safeName = sanitizeProfileName(name)
  const relative = relativeProfilePathFromName(safeName)
  const absolute = absoluteProfilePath(relative)
  await ensureFileExists(absolute, '')
  await setStartupProfilePath(relative)
  const content = await fs.readFile(absolute, 'utf8')
  return { path: relative, name: safeName, content }
})

ipcMain.handle('library-list-profiles', async () => {
  return listLibraryProfiles()
})

ipcMain.handle('library-create-profile', async () => {
  await ensureRequiredFiles()
  const name = await generateUniqueProfileName()
  const relative = relativeProfilePathFromName(name)
  const absolute = absoluteProfilePath(relative)
  await fs.writeFile(absolute, `${PROFILE_TEMPLATE_LINES.join('\n')}\n`, 'utf8')
  await setStartupProfilePath(relative)
  return { name, path: relative, content: `${PROFILE_TEMPLATE_LINES.join('\n')}\n` }
})

ipcMain.handle('library-save-profile', async (_event, name: string, content: string) => {
  const savedName = await saveLibraryProfile(name, content)
  return { name: savedName }
})

ipcMain.handle('library-rename-profile', async (_event, oldName: string, newName: string) => {
  await ensureRequiredFiles()
  const safeOld = sanitizeProfileName(oldName)
  let safeNew = sanitizeProfileName(newName)
  if (!safeNew) {
    throw new Error('New profile name cannot be empty.')
  }
  if (safeOld.toLowerCase() === safeNew.toLowerCase()) {
    const relative = relativeProfilePathFromName(safeOld)
    const content = await fs.readFile(absoluteProfilePath(relative), 'utf8')
    return { name: safeOld, path: relative, content }
  }
  const existing = await listLibraryProfiles()
  const conflict = existing
    .filter(name => name.toLowerCase() !== safeOld.toLowerCase())
    .some(name => name.toLowerCase() === safeNew.toLowerCase())
  if (conflict) {
    safeNew = await generateUniqueProfileName(safeNew)
  }
  const oldRelative = relativeProfilePathFromName(safeOld)
  const newRelative = relativeProfilePathFromName(safeNew)
  const oldAbsolute = absoluteProfilePath(oldRelative)
  const newAbsolute = absoluteProfilePath(newRelative)
  await ensureFileExists(oldAbsolute, '')
  await fs.rename(oldAbsolute, newAbsolute)
  const active = await getStartupProfilePath()
  if (active && active.toLowerCase() === oldRelative.toLowerCase()) {
    await setStartupProfilePath(newRelative)
  }
  const content = await fs.readFile(newAbsolute, 'utf8')
  return { name: safeNew, path: newRelative, content }
})

ipcMain.handle('library-load-profile', async (_event, name: string) => {
  const content = await loadLibraryProfile(name)
  return { name, content }
})

ipcMain.handle('library-delete-profile', async (_event, name: string) => {
  const fallback = await deleteLibraryProfile(name)
  return { success: true, fallback }
})

ipcMain.handle('library-copy-active-profile', async () => {
  await ensureRequiredFiles()
  const activeRelative = await ensureActiveProfileExists()
  const activeAbsolute = absoluteProfilePath(activeRelative)
  const content = await fs.readFile(activeAbsolute, 'utf8')
  const activeName = path.basename(activeRelative, path.extname(activeRelative))
  const copyName = await generateCopyProfileName(activeName)
  const copyRelative = relativeProfilePathFromName(copyName)
  const copyAbsolute = absoluteProfilePath(copyRelative)
  await fs.writeFile(copyAbsolute, content ?? '', 'utf8')
  await setStartupProfilePath(copyRelative)
  return { name: copyName, path: copyRelative, content }
})

ipcMain.handle('recalibrate-gyro', async () => {
  const injected = await tryInjectConsoleCommand(STARTUP_COMMAND)
  if (injected) {
    startCalibrationCountdown(calibrationSecondsSetting)
    return { success: true }
  }
  await writeLog('Failed to inject OnStartUp.txt for recalibration.')
  return { success: false }
})

ipcMain.handle('launch-jsm', async (_event, calibrationSeconds = 5) => {
  calibrationSecondsSetting = calibrationSeconds
  await launchJoyShockMapper(calibrationSecondsSetting)
})

ipcMain.handle('terminate-jsm', async () => {
  await terminateJoyShockMapper()
})

ipcMain.handle('minimize-temporarily', () => {
  if (!win) return
  win.minimize()
  setTimeout(() => {
    if (!win) return
    win.restore()
    win.focus()
  }, 2500)
})

ipcMain.handle('get-calibration-seconds', async () => calibrationSecondsSetting)

ipcMain.handle('set-calibration-seconds', async (_event, seconds: number) => {
  await writeCalibrationSecondsToStartup(seconds)
  return calibrationSecondsSetting
})

ipcMain.handle('load-calibration-preset', async () => {
  await ensureRequiredFiles()
  await fs.mkdir(CALIBRATION_DIR, { recursive: true })
  const active = (await getStartupProfilePath()) ?? DEFAULT_PROFILE_RELATIVE
  const calibrationRelative = path.posix.join('..', 'GyroConfigs', '_3Dcalibrate.txt')
  const calibrationAbsolute = path.join(CALIBRATION_DIR, '_3Dcalibrate.txt')
  try {
    await fs.access(calibrationAbsolute)
  } catch {
    await writeLog(`Calibration preset not found at ${calibrationAbsolute}`)
    return { success: false, activeProfile: active }
  }
  const injected = await tryInjectConsoleCommand(calibrationRelative)
  return { success: injected, activeProfile: active, calibrationProfile: calibrationRelative }
})

ipcMain.handle('read-calibration-preset', async () => {
  await ensureRequiredFiles()
  await fs.mkdir(CALIBRATION_DIR, { recursive: true })
  const calibrationRelative = path.posix.join('..', 'GyroConfigs', '_3Dcalibrate.txt')
  const calibrationAbsolute = path.join(CALIBRATION_DIR, '_3Dcalibrate.txt')
  try {
    const content = await fs.readFile(calibrationAbsolute, 'utf8')
    return { success: true, calibrationProfile: calibrationRelative, content }
  } catch (err) {
    await writeLog(`Failed to read calibration preset: ${String(err)}`)
    return { success: false }
  }
})

ipcMain.handle('save-calibration-preset', async (_event, content: string) => {
  await ensureRequiredFiles()
  await fs.mkdir(CALIBRATION_DIR, { recursive: true })
  const calibrationRelative = path.posix.join('..', 'GyroConfigs', '_3Dcalibrate.txt')
  const calibrationAbsolute = path.join(CALIBRATION_DIR, '_3Dcalibrate.txt')
  try {
    await fs.writeFile(calibrationAbsolute, content ?? '', 'utf8')
    return { success: true, calibrationProfile: calibrationRelative }
  } catch (err) {
    await writeLog(`Failed to save calibration preset: ${String(err)}`)
    return { success: false }
  }
})

ipcMain.handle('calibration-run-command', async (_event, command: string) => {
  return runConsoleCommandWithOutput(command)
})
