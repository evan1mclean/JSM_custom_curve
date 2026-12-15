/**
 * Application shell: navigation, side rail, modals.
 * Keys are the original English strings (see src/i18n/index.ts).
 */
const app: Record<string, string> = {
  // Brand is a product name — keep it as-is.
  'JSM Custom Curve': 'JSM Custom Curve',

  // Primary navigation
  'Gyro & Sensitivity': '陀螺仪与灵敏度 (Gyro & Sensitivity)',
  'Keybinds': '按键绑定 (Keybinds)',
  'Touchpad': '触摸板 (Touchpad)',
  'Sticks': '摇杆 (Sticks)',
  'JSM Documentation': 'JSM 官方文档',

  // Sub navigation
  'Gyro Behavior': '陀螺仪行为 (Gyro Behavior)',
  'Noise & Steadying': '噪声与稳定度 (Noise & Steadying)',
  'Global Settings': '全局设置 (Global Settings)',
  'Face': '面键 (Face)',
  'D-pad': '十字键 (D-pad)',
  'Bumpers': '肩键 (Bumpers)',
  'Triggers': '扳机 (Triggers)',
  'Center': '中央键 (Center)',
  'Paddles': '背键 (Paddles)',
  'Extra': '额外按键 (Extra)',
  'Mode': '模式 (Mode)',
  'Bindings': '按键绑定 (Bindings)',
  'Modes & Settings': '模式与设置 (Modes & Settings)',

  // Top bar
  'JSM Version': 'JSM 版本 (JSM Version)',
  'Legacy': '传统版 (Legacy)',

  // Right rail
  'Profile': '配置文件 (Profile)',
  'Quick switch': '快速切换',
  'Select profile': '选择配置文件',
  'Manage profiles': '管理配置文件',
  'Open config folder': '打开配置文件夹 (Open config folder)',
  'Unsaved profile': '未保存的配置文件',
  'Controllers rescanned.': '已重新检测手柄。',
  'Controllers rescanned and gyro recalibrated.': '已重新检测手柄并完成陀螺仪校准。',
  'Controllers rescanned. Recalibrate gyro manually if needed.':
    '已重新检测手柄；陀螺仪校准未能自动开始，请手动点「重新校准陀螺仪」。',
  'Start JoyShockMapper first, then scan for controllers.': '请先启动 JoyShockMapper，再重新检测手柄。',
  'Failed to rescan controllers.': '重新检测手柄失败。',
  'Failed to open the config folder.': '打开配置文件夹失败。',
  'Device refresh is only available in the desktop app.': '仅在桌面版中支持刷新手柄。',
  'Open config folder is only available in the desktop app.': '仅在桌面版中支持打开配置文件夹。',

  // Real-world calibration modal
  'Real-world calibration': '真实世界校准 (Real-world calibration)',
  'Set your in-game sensitivity and number of turns below, then apply the preset to JSM. In-game, rotate the stick to complete exactly that many full rotations in game. More turns gives a more accurate calculation. Come back here and hit Run Calculation.':
    '在下方填写游戏内灵敏度与旋转圈数，然后把预设应用到 JSM。进入游戏后推动摇杆，让角色在游戏中正好完整旋转所填的圈数。圈数越多，计算结果越准确。完成后回到这里点击"开始计算"。',
  'In-Game Sensitivity': '游戏内灵敏度 (In-Game Sensitivity)',
  'Counter OS mouse speed': '抵消系统鼠标速度 (Counter OS mouse speed)',
  'Enable for non-raw-input games when Windows pointer speed isn’t 6/11.':
    '适用于不使用原始输入的游戏；当 Windows 指针速度不是 6/11 时需要开启。',
  'Number of turns': '旋转圈数 (Number of turns)',
  'Run calculation': '开始计算 (Run calculation)',
  'Calculation result': '计算结果 (Calculation result)',
  'Calibrating': '正在校准 (Calibrating)',

  // Profiles modal
  'Profiles': '配置文件管理 (Profiles)',

  // Language picker
  'Interface language': '界面语言 (Interface language)',
  'Use Chinese for the interface': '使用中文界面',
  'Use English for the interface': '使用英文界面',
}

export default app
