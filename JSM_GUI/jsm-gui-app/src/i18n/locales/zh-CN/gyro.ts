/**
 * Gyro tabs: behavior, sensitivity/curves, noise & steadying.
 * Keys are the original English strings (see src/i18n/index.ts).
 */
const gyro: Record<string, string> = {
  // Sensitivity panel chrome
  'Gyro Sensitivity Controls': '陀螺仪灵敏度控制 (Gyro Sensitivity Controls)',
  'Static Sensitivity': '固定灵敏度 (Static Sensitivity)',
  'Acceleration Curve': '加速曲线 (Acceleration Curve)',
  'Mode shift button': '模式切换按键 (Mode shift button)',
  'Base values': '基础值 (Base values)',
  'Mode shift': '模式切换 (Mode shift)',

  // Static sensitivity
  'Static Sens (X)': '固定灵敏度 X (Static Sens X)',
  'Static Sens (Y)': '固定灵敏度 Y (Static Sens Y)',

  // Acceleration curve form
  'Acceleration curve': '加速曲线 (Acceleration curve)',
  'Linear': '线性 (Linear)',
  'Natural': '自然 (Natural)',
  'Power': '幂函数 (Power)',
  'Sigmoid': 'S 形 (Sigmoid)',
  'Quadratic': '二次方 (Quadratic)',
  'Jump': '跳变 (Jump)',
  'Min Sens (X)': '最小灵敏度 X (Min Sens X)',
  'Min Sens (Y)': '最小灵敏度 Y (Min Sens Y)',
  'Max Sens (X)': '最大灵敏度 X (Max Sens X)',
  'Max Sens (Y)': '最大灵敏度 Y (Max Sens Y)',
  'Roll Contribution (%)': '横滚贡献 % (Roll Contribution)',
  'Min Threshold': '最小阈值 (Min Threshold)',
  'Max Threshold': '最大阈值 (Max Threshold)',
  'Max Threshold (jump point)': '最大阈值 / 跳变点 (Max Threshold)',
  'Natural midpoint (vHalf)': '自然曲线中点 vHalf (Natural midpoint)',
  'Sigmoid midpoint (vMid)': 'S 形曲线中点 vMid (Sigmoid midpoint)',
  'Sigmoid width': 'S 形曲线宽度 (Sigmoid width)',
  'Jump tau (smoothness)': '跳变平滑时间 tau (Jump tau)',
  'Power vRef': '幂函数参考速度 vRef (Power vRef)',
  'Power exponent': '幂函数指数 (Power exponent)',
  'deg/sec': '度/秒 (deg/sec)',

  // Gyro behavior
  'Easy real world calibration method': '简易真实世界校准法',
  'Calculate real world calibration manually': '手动计算真实世界校准值',
  'Real World Calibration': '真实世界校准 (Real World Calibration)',
  'Polling Tick Time': '轮询间隔 (Polling Tick Time)',
  'Gyro Space': '陀螺仪空间 (Gyro Space)',
  'Gyro Axis X': '陀螺仪 X 轴 (Gyro Axis X)',
  'Gyro Axis Y': '陀螺仪 Y 轴 (Gyro Axis Y)',
  'Inverted': '反转 (Inverted)',
  'Local': '本地 (Local)',
  'Yaw + Roll': '偏航 + 横滚 (Yaw + Roll)',
  'Player Turn': '玩家转身 (Player Turn)',
  'World Turn': '世界转身 (World Turn)',
  'Connected controllers': '已连接的手柄 (Connected controllers)',
  'Controller type and VID:PID detected by JSM. Toggle to ignore gyro output per device.':
    'JSM 检测到的手柄类型与 VID:PID。可按设备单独忽略其陀螺仪输出。',
  'Ignore gyro output': '忽略陀螺仪输出 (Ignore gyro output)',
  'Scan for controllers': '重新检测手柄 (Scan)',
  'Scanning…': '检测并校准中… (Scanning…)',
  'Auto-detect new controllers': '自动检测新手柄 (Auto-detect)',
  'Toggles JSM AUTOCONNECT: when off, newly connected controllers are not picked up until you scan.':
    '对应 JSM 的 AUTOCONNECT 开关：关闭后新接上的手柄不会自动出现，需要点「重新检测手柄」。',
  'Windows mouse multiplier: {multiplier}× (registry value {registry})':
    '当前系统鼠标倍率：{multiplier}×（注册表值 {registry}）',
  'System multiplier is 1.0× — Counter OS mouse speed does not change output.':
    '系统倍率为 1.0×（6/11），开启「抵消系统鼠标速度」也不会改变输出。',
  'With Counter OS mouse speed ON, JSM output is scaled ×{factor}. Raw Input games ignore this — keep it OFF for them.':
    '开启后 JSM 输出会整体 ×{factor}；Raw Input 游戏（BO6、CS2、Apex 等）不受此设置影响，请保持关闭。',
  'No controller detected. Connect a controller, then click Scan for controllers.':
    '未检测到手柄。连上手柄后点「重新检测手柄」。',
  'Controller detection needs the SDL backend. Switch to SDL in the top-right menu.':
    '手柄检测需要 SDL 版本。请在右上角菜单切换到 SDL。',

  // Noise & steadying
  'Increase deadzone/steadying to damp the live gyro noise shown below; higher values reduce tiny movements when the controller is at rest.':
    '调大死区 / 稳定度可以抑制下方实时显示的陀螺仪抖动；数值越大，手柄静止时的细微漂移越小。',
  'Deadzone (°/s)': '死区 (°/s) (Deadzone)',
  'Steadying (°/s)': '稳定度 (°/s) (Steadying)',
  'Gyro Smooth Time (sec)': '陀螺仪平滑时间（秒） (Gyro Smooth Time)',
  'Gyro Smooth Threshold (RWS)': '陀螺仪平滑阈值 (RWS) (Gyro Smooth Threshold)',
  'Gyro Smoothing Decay': '平滑衰减 (Smoothing Decay)',
  'One Euro Filter': 'One Euro 滤波 (One Euro Filter)',
  'One Euro Min Cutoff (default 6.0)': 'One Euro 最小截止频率（默认 6.0）',
  'One Euro Speed Coeff (default 0.3)': 'One Euro 速度系数（默认 0.3）',
  'Angle Snapping (degrees)': '角度吸附（度） (Angle Snapping)',
  'Ease Angle Snapping': '缓动角度吸附 (Ease Angle Snapping)',
  'Decel Brake Strength': '减速刹车强度 (Decel Brake Strength)',
  'Decel Brake Threshold (°/s)': '减速刹车阈值 (°/s) (Decel Brake Threshold)',
  '1 = base speed · Real World Calibration (RWC) is the overall multiplier':
    '1 = 基准速度 · 真实世界校准 (RWC) 才是整体倍率',
}

export default gyro
