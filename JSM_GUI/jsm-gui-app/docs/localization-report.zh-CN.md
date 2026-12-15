# JSM Custom Curve GUI 中文化、体验修复与排查报告

- 基于上游发布版 `v2.1.0-jsm-gui`（仓库 `evan1mclean/JSM_custom_curve`，MIT）
- 改动范围：**仅 Electron 主进程 / 预加载脚本 + React 前端**；未修改任何 C++ 源码，未替换 `bin/` 里的官方 `JoyShockMapper.exe`
- 语言：简体中文（默认）+ English（原有），术语采用「中文 (English)」双写规则（如 `死区 (Deadzone)`、`甩杆模式 (Flick Stick)`、`陀螺仪空间 (Gyro Space)`）；所有发送给 JSM 的命令名、枚举与配置文本保持原样

## 一、功能改动

### 1. 多语言框架
- `src/i18n/index.ts`：轻量 `t()` / `useI18n()` 实现，key 为原英文界面文本，缺失翻译回退英文；`localStorage['jsm-gui.locale']` 持久化；`<html lang>` 同步；语言选择下拉 `LanguageToggle` 位于左侧栏底部（`界面语言 (Interface language)`，默认简体中文）。
- 词典：`src/i18n/locales/zh-CN/{app,common,gyro,help,keymap,profile,sticks,index}.ts`（zh-CN 约 470 条）与 `src/i18n/locales/en.ts`（English 以原英文为 key 的别名表）；新增语言只需新增一份词典并注册 `LOCALES`。
- 只翻译显示文本，配置文件预览与写入 JSM 的内容保持英文（如 `ON/OFF/RESTART_GYRO_CALIBRATION` 等）。

### 2. 参数说明提示（HelpTip）
- 新增 `src/components/HelpTip.tsx` + `HelpTip.module.css`：标签旁的 `?` 图标，悬停/键盘聚焦弹出说明；文案统一分「体感：… / 调节：… / 建议：…」三段，涵盖实际手感、调大/调小的影响与新手推荐区间。
- 文案集中管理于 `src/i18n/locales/tips.ts`（zh/en 各约 45 条），覆盖陀螺仪灵敏度/加速曲线/阈值/死区/平滑/One Euro/角度吸附/减速刹车/陀螺仪空间/抵消系统鼠标速度/已连接手柄热插拔/摇杆模式/环形模式/内外死区等。
- 弹窗位置在靠近视口底部时自动向上翻转，避免被裁切。

### 3. 数字输入框修复（问题 2：无法输入 `0.07`）
- 新增 `src/components/NumberField.tsx`（`type="text"` + `inputMode="decimal"`，保留输入中间态如 `0.`/`0.0`，失焦时 trim/夹取/格式化，Enter 失焦，↑/↓ 按 step 步进，聚焦全选），替换全应用 50 处原生 `type="number"` 输入框（`src/components/**`、`src/App.tsx`）。
- 移除 `StickSettingsCard` 中会吞掉小数点的 `useDeadzoneDraft` 归一化逻辑。
- 配合 `src/styles/forms.css` 的 `input[data-number-field]` 全局样式修复因更换输入框类型导致的样式退化。

### 4. 提示文案纠错（问题 1）
- `tips.ts`：静态灵敏度提示改为「1 = 基准速度 · 真实世界校准 (RWC) 才是整体倍率」；加速曲线「建议」改为「先让 Min = Max ≈ 1（基准倍率），稳定后再把 Max 调到 Min 的 1.5–3 倍」。
- `StaticSensForm` 的 X/Y 输入框增加占位符 `1` 与说明行。

### 5. 2× 输出问题排查结论与「抵消系统鼠标速度」提示
- 根因（未改 C++）：JSM 在 `COUNTER_OS_MOUSE_SPEED` 开启时按 Windows 指针速度映射表换算（注册表值 6 → 倍率 0.5），RWC/甩杆路径会再除以该倍率 → 输出整体 ×2。仅影响使用 **Raw Input**（如 COD 系列）的游戏。
- 新增 IPC `get-os-mouse-speed`：主进程用 `reg query "HKCU\Control Panel\Mouse" /v MouseSensitivity` 读取注册表（失败时静默回退），返回 `{ registryValue, multiplier, outputFactor }`。
- 界面在「抵消系统鼠标速度 (Counter OS mouse speed)」下方实时显示琥珀色警示，例如：`当前系统鼠标倍率：0.5×（注册表值 6） · 开启后 JSM 输出会整体 ×2.0；Raw Input 游戏（BO6、CS2、Apex 等）不受此设置影响，请保持关闭。`（倍率为 1.0× 时改为普通灰色说明）。
- 对应 tooltip 同步说明该机制与建议。

### 6. 重新检测手柄 + 自动重新校准陀螺仪
- `refresh-devices` IPC：注入 `RECONNECT_CONTROLLERS` → 等待 800ms → 注入 `OnStartUp.txt`（其中包含 `RESTART_GYRO_CALIBRATION` / `SLEEP` / `FINISH_GYRO_CALIBRATION`）并启动界面校准倒计时；失败时返回原因。
- 按钮在扫描中变为 `检测并校准中… (Scanning…)` 并禁用；成功 toast `已重新检测手柄并完成陀螺仪校准。`，失败 toast `请先启动 JoyShockMapper，再重新检测手柄。`。

### 7. AUTOCONNECT 改为行内小勾选
- 原大号拨动开关改为行内 checkbox（`自动检测新手柄 (Auto-detect)`），带 tooltip 说明「对应 JSM 的 AUTOCONNECT 开关：关闭后新接上的手柄不会自动出现，需要点『重新检测手柄』」；读写 `AUTOCONNECT = ON/OFF`。

### 8. 「打开配置文件夹」入口调整
- 从右侧栏移到「配置文件管理 (Profiles)」弹窗内（`打开配置文件夹 (Open config folder)`），点击后打开 `bin/profiles-library` 并自动创建目录。

### 9. 其它体验修复
- 遥测过期（2.5s 无数据）时清空界面中的旧设备/转速显示；主进程回放最新遥测包前先判断是否新鲜。
- HelpTip 底部防裁切翻转；AUTOCONNECT 行内布局修复。
- `scripts/fix-integrity.ps1`：将工作区层级重新标记为 Medium Integrity（用于本地安装/启动测试时的权限排查，不属于应用代码；可按需删除）。

## 二、验证

- `node_modules\.bin\tsc.cmd --noEmit` → EXIT 0
- `node_modules\.bin\vite.cmd build` → EXIT 0
- CDP 端到端（Electron 39 / `--remote-debugging-port`）：
  - `window.electronAPI.getOsMouseSpeed()` 返回 `{"success":true,"registryValue":6,"multiplier":0.5,"outputFactor":2}`，界面提示文本与预期一致
  - 摇杆内死区逐字符输入 `0 → 0. → 0.0 → 0.07` 不丢失，配置预览得到 `LEFT_STICK_DEADZONE_INNER = 0.07`
  - 静态灵敏度输入 `1.25` → `GYRO_SENS = 1.25 1`
  - 扫描按钮流程：`检测并校准中… (Scanning…)` → toast `已重新检测手柄并完成陀螺仪校准。` 且右侧出现 `正在校准 (Calibrating) (3)`
  - 配置文件管理弹窗按钮列表包含 `打开配置文件夹 (Open config folder)`
  - 打包版（`win-unpacked`）同样通过：标题、扫描按钮、AUTOCONNECT 勾选框、系统倍率提示、IPC 全部正常
- 验收截图见 `i18n-preview/step1`–`step5`（工作区根目录）。

## 三、构建与产物（Windows x64，版本 2.1.0）

因本机环境限制（无代码签名证书、7z 创建符号链接被拒），采用两阶段构建：

```powershell
$env:ELECTRON_CACHE = "$PWD\.cache\electron"
$env:ELECTRON_BUILDER_CACHE = "$PWD\.cache\builder"
$env:TEMP = "$PWD\.tmp"; $env:TMP = $env:TEMP

# 1) 生成 win-unpacked（跳过 rcedit/sign）
node_modules\.bin\electron-builder.cmd --win --dir "--config.win.signAndEditExecutable=false"

# 2) 用 rcedit 写入图标与版本信息
.tmp\rcedit-x64.exe "release\2.1.0\win-unpacked\JoyShockMapper Custom Curve.exe" `
  --set-icon "public\gyro-icon.ico" --set-file-version 2.1.0 --set-product-version 2.1.0 `
  --set-version-string ProductName "JoyShockMapper Custom Curve" `
  --set-version-string FileDescription "JoyShockMapper Custom Curve" `
  --set-version-string OriginalFilename "JoyShockMapper Custom Curve.exe" `
  --set-version-string CompanyName "Evan McLean"

# 3) 写入 resources\app-update.yml（见下）后打包安装器与便携 zip
node_modules\.bin\electron-builder.cmd --prepackaged "release\2.1.0\win-unpacked" --win nsis zip "--config.win.signAndEditExecutable=false"
```

`release\2.1.0\win-unpacked\resources\app-update.yml`：

```yaml
provider: github
owner: evan1mclean
repo: JSM_custom_curve
updaterCacheDirName: jsm-gui-app-updater
```

本次产物：

| 文件 | 大小（字节） | SHA-256 |
| --- | ---: | --- |
| `release\2.1.0\JoyShockMapper-Custom-Curve-2.1.0.exe`（NSIS 安装器） | 98,747,851 | `92AE566B83BCBF9B34E28F0E181A7788FAC401ADF2650EF60CE042A4C4DBAB9B` |
| `release\2.1.0\JoyShockMapper-Custom-Curve-2.1.0.zip`（便携版） | 136,256,334 | `FD605745E1959B14B256573B1EFBC45E1E01863EEBD6F8C1738776F2FD0931F8` |

说明：`release/`、`.cache/`、`.tmp/`、`node_modules/`、`dist/`、`bin/` 不提交到 git 仓库。

## 四、已知限制与后续

- 帮助页正文（`src/assets/docs/JSM-docs.md`，约 10 万字符）仍为英文原文，仅页面框架按钮已中文化。
- 扳机模式下拉里的协议枚举值（如 `NO_SKIP`）与手柄型号名按原样保留英文。
- 物理按键名（`L1 / R1`、`Up`、`LS Up` 等）与部分品牌型号名按术语规则保留英文。
- 应用内更新仍指向上游 `evan1mclean/JSM_custom_curve` 的 GitHub Release（`electron-builder.json5` 的 publish 配置未改），因此本中文分支需要单独发布渠道时请调整 `publish` 配置。
- 未做代码签名，Windows SmartScreen 可能对安装包提示未知发布者。

## 五、后续扩展语言

1. 在 `src/i18n/locales/` 新建 `<locale>/index.ts` 词典（key 为英文原文）。
2. 在 `src/i18n/index.ts` 的 `LocaleId` 与 `LOCALES` 中加入该语言。
3. 在 `src/i18n/locales/tips.ts` 的 `TIP_TEXTS` 中补充该语言的提示文案。
4. 新增界面文案时，同时把英文 key 加入对应分组词典即可，缺失条目会自动回退英文。
