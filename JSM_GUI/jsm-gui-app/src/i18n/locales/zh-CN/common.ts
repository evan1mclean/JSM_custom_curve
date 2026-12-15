/**
 * Shared UI vocabulary: buttons, status pills, toasts, generic labels.
 * Keys are the original English strings (see src/i18n/index.ts).
 */
const common: Record<string, string> = {
  // Actions
  'Apply Changes': '应用更改',
  'Apply': '应用',
  'Cancel': '取消',
  'Close': '关闭',
  'Save': '保存',
  'Delete': '删除',
  'Rename': '重命名',
  'Import': '导入',
  'Create': '创建',
  'Load': '加载',
  'Copy': '复制',

  // Generic toggles
  'Off': '关闭',
  'On': '开启',
  'Off (default)': '关闭（默认）',
  'Default': '默认',
  'Use default': '使用默认值',
  'No mode shift': '无模式切换',

  // Status / pending
  'Pending changes — click Apply to send to JoyShockMapper.':
    '有尚未应用的更改 — 点击"应用"发送至 JoyShockMapper。',
  'Calibrating — place controller on a flat surface':
    '正在校准 — 请将手柄平放在水平面上',
  'Recalibration started.': '已开始重新校准。',
  'Failed to start recalibration.': '无法启动重新校准。',
  'Recalibrating…': '正在重新校准…',
  'Recalibrate gyro': '重新校准陀螺仪',
  'Active profile: {name}': '当前配置文件：{name}',

  // Theme
  'Switch to dark mode': '切换到深色模式',
  'Switch to light mode': '切换到浅色模式',
  'Light': '浅色',
  'Dark': '深色',

  // Telemetry / graph
  'Live packets streaming': '实时数据流',
  'Gyro Speed': '陀螺仪速度 (Gyro Speed)',
  'Timestamp': '时间戳 (Timestamp)',
  'Sample Rate': '采样率 (Sample Rate)',
  'Sensitivity': '灵敏度 (Sensitivity)',
  'Normalized output velocity': '归一化输出速度 (Normalized output velocity)',
  'Active Sens': '当前灵敏度 (Active Sens)',
  'Provide required sensitivity + curve inputs to preview.':
    '请先填写灵敏度与曲线参数以显示预览。',
  'Threshold (°/s)': '阈值 (°/s)',

  // Updater
  'Update v{version} available.': '发现新版本 v{version}。',
  'Download Now': '立即下载',
  'Later': '稍后',
  'Downloading update… {progress}%': '正在下载更新… {progress}%',
  'Update ready to install.': '更新已就绪，可以安装。',
  'Restart Now': '立即重启',

  // Controller types
  'Unknown': '未知',

  // Profile toasts / errors
  'Failed to apply keymap.': '应用按键映射失败。',
  'Failed to load profile from library.': '从配置文件库加载失败。',
  'Failed to create profile.': '创建配置文件失败。',
  'Failed to rename profile.': '重命名配置文件失败。',
  'Failed to delete profile.': '删除配置文件失败。',
  'Failed to import profile.': '导入配置文件失败。',
  'Failed to copy active profile.': '复制当前配置文件失败。',
  'Profile name cannot be empty.': '配置文件名称不能为空。',
  'Applied {name} to JoyShockMapper (restarted).':
    '已将 {name} 应用到 JoyShockMapper（已重启）。',
  'Applied {name} to JoyShockMapper.': '已将 {name} 应用到 JoyShockMapper。',
  'Loaded "{name}" from library and applied it to JoyShockMapper.':
    '已从配置文件库加载 "{name}" 并应用到 JoyShockMapper。',
  'Deleted "{name}" from library.': '已从配置文件库删除 "{name}"。',
  'Imported "{name}" into the editor. Click Apply to use it.':
    '已将 "{name}" 导入编辑器。点击"应用"即可使用。',
  'Copied active profile to "{name}".': '已将当前配置文件复制为 "{name}"。',

  // Calibration toasts / errors
  'Calibration preset loaded.': '校准预设已加载。',
  'Failed to load calibration preset.': '加载校准预设失败。',
  'No response captured.': '未捕获到响应。',
  'Failed to run calculation: {error}': '运行计算失败：{error}',
}

export default common
