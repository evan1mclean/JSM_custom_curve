/**
 * Profile library / profile file UI vocabulary.
 * Keys are the original English strings (see src/i18n/index.ts).
 */
const profile: Record<string, string> = {
  // Profile manager
  'Unsaved changes on current profile': '当前配置文件有未保存的更改',
  'Library': '配置文件库 (Library)',
  'Select a profile to load it into the editor, or rename/delete existing ones.':
    '选择一个配置文件即可加载到编辑器，也可以重命名或删除已有配置文件。',
  'Refreshing…': '刷新中…',
  'No saved profiles yet. Click Add profile to get started.':
    '还没有保存的配置文件。点击"新建配置文件 (Add Profile)"开始。',
  'Active': '使用中 (Active)',
  'Confirm delete': '确认删除 (Confirm delete)',
  'Add Existing Config': '导入已有配置 (Add Existing Config)',
  'Copy Active Profile': '复制当前配置文件 (Copy Active Profile)',
  'Add Profile': '新建配置文件 (Add Profile)',
  'Not running in JoyShockMapper yet': '尚未在 JoyShockMapper 中运行',

  // Real-world calibration guide modal
  'Easy real world calibration method': '轻松完成真实世界校准 (Real World Calibration)',
  'The easiest way to get your Real World Calibration value is via':
    '获取真实世界校准 (RWC) 数值最简单的方法，是使用',
  'Follow these steps:': '按以下步骤操作：',
  'Open the site and set the': '打开网站，把',
  'Units': '单位 (Units)',
  'dropdown to': '下拉框设置为',
  'Counts': '计数 (Counts)',
  'Select your game from the game list.': '在游戏列表中选择你的游戏。',
  'Enter values for Sensitivity and DPI — any values work, but remember what you entered.':
    '输入灵敏度和 DPI — 数值可以随意填，但请记住你填了什么。',
  'Take note of the': '记下网站显示的',
  'value the site displays.': '数值。',
  'Enter that sensitivity and counts value in the fields below — your RWC will be computed automatically using:':
    '把该灵敏度和计数填入下方输入框 — 会自动用下面的公式计算出 RWC：',
  'mouse-sensitivity.com guide screenshot': 'mouse-sensitivity.com 操作示意图',
  'Counts (from mouse-sensitivity.com)': '计数（来自 mouse-sensitivity.com）(Counts)',
  'Computed RWC': '计算得出的 RWC (Computed RWC)',
  'e.g. 1': '例如 1',
  'e.g. 14400': '例如 14400',
}

export default profile
