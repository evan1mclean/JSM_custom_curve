/**
 * Long-form help shown by the `?` icons next to advanced settings.
 *
 * Kept out of the main message dictionaries on purpose: these are paragraphs,
 * not UI labels, and they are looked up by a stable id (not by English text).
 * Every entry uses the same shape so the tooltip can style the prefix:
 *
 *   体感：what the parameter actually feels like in game
 *   调节：what happens when you raise / lower it
 *   建议：a sensible starting range for a newcomer
 *
 * `en` is the fallback for every other language.
 */

export type TipLanguage = 'zh' | 'en'

const zhTips: Record<string, string> = {
  gyroSpace: `体感：决定光标跟随的参照系。LOCAL 跟手柄自身朝向走，最直观；PLAYER_TURN 以角色转身为参照，转身时准星不会被带走；WORLD_TURN 锁定世界方向，视角最稳。
调节：这是三种模式切换，不是大小调节。YAW_PLUS_ROLL 会把手柄左右侧倾（roll）也混进水平转向。
建议：新手先用 LOCAL；常需要转身跟枪（FPS）用 PLAYER_TURN；追求稳定视角用 WORLD_TURN。`,
  rwc: `体感：真实世界校准值 = 手柄每转 1°，输出多少鼠标计数。它决定整体快慢，填错时要么拖不动、要么滑得抓不住。
调节：调大 → 同样转动手腕光标跑得更远；调小 → 更慢、更精细。
建议：点“轻松完成真实世界校准”自动测量最省事；手动值常见 1–10，先校准再动灵敏度。`,
  inGameSens: `体感：告诉 JSM 你在游戏里设置的灵敏度，用于换算成鼠标位移，让“转多少度、准星走多少”更接近 1:1。
调节：调大 → JSM 认为游戏更敏感，会减少输出的鼠标位移；调小则相反。
建议：照抄游戏内实际数值（如 0.5 / 1.0 / 2.0），换游戏后记得同步改。`,
  tickTime: `体感：JSM 读取手柄数据的间隔。越小越跟手，但更吃 CPU、噪声也更明显。
调节：1 ms≈1000 Hz 最跟手；3 ms≈333 Hz 更省电、曲线更平滑。
建议：手柄支持 1000 Hz 就选 1 ms；无线或续航优先选 2–3 ms（右侧会显示实测频率）。`,
  counterOs: `体感：让 JSM 按 Windows“指针速度”的倍率反向补偿，使不吃原始输入的游戏保持一致的鼠标位移。
调节：系统倍率不是 1.0×（6/11）时，开启会让 JSM 输出整体乘以该倍率——系统 0.5× 时输出 ×2、1.25× 时输出 ÷1.25；系统为 6/11 时开启没有效果。开关下方会实时显示检测到的系统倍率。
建议：Raw Input 游戏（COD BO6、CS2、Apex、OW2 等）忽略系统指针速度，请保持关闭，否则灵敏度会莫名翻倍或变慢；只有确认游戏读取系统指针速度、且系统不在 6/11 时才开启（或先把系统调到 6/11）。`,
  accelCurve: `体感：转动越快，灵敏度自动越高——慢转精细瞄准、快转快速转身。曲线决定“从慢到快”这段过渡的形状。
调节：切换的是曲线形状。LINEAR 匀速过渡最可预期；NATURAL / SIGMOID 过渡柔和；POWER / QUADRATIC 前段更平、后段更冲；JUMP 到点突然变快。
建议：新手先用 LINEAR 或 NATURAL，熟悉后再试其它曲线。`,
  sensitivityRange: `体感：Min 是慢转时的灵敏度，Max 是快转时的灵敏度。两者相等就等于固定灵敏度。
调节：Max 调大 → 快速甩枪更快；Min 调小 → 慢转更稳、更细。
建议：新手先让 Min = Max ≈ 1（基准倍率），稳定后再把 Max 调到 Min 的 1.5–3 倍。`,
  minThreshold: `体感：低于这个转速就完全不动（死区），用来过滤手抖和漂移。
调节：调大 → 更稳，但起步会有“门槛感”；调小 → 更跟手，但轻微抖动也会让准星动。
建议：新手 1–3 °/s，静止时仍有漂移再加。`,
  maxThreshold: `体感：达到这个转速时使用最大灵敏度——LINEAR、QUADRATIC 的终点，也是 JUMP 的跳变点。
调节：调大 → 要甩得更快才到最高灵敏；调小 → 更早到顶、更容易过冲。
建议：新手 100–300 °/s，结合真实世界校准和游戏灵敏度一起调。`,
  naturalVHalf: `体感：NATURAL 曲线的“半程点”——转到这个速度时，灵敏度正好落在 Min 与 Max 的中点。
调节：调大 → 曲线更平缓，要转更快才升到高灵敏；调小 → 更快进入高灵敏，更冲。
建议：新手 150–300 °/s（默认 200）；大屏或低灵敏度玩家可再调大。`,
  powerVRef: `体感：POWER 曲线的参考速度，转速达到它时曲线大约走到 63%。
调节：调大 → 要转更快才明显加速；调小 → 低速就加速，更快但更难稳。
建议：新手从 50–200 °/s 起步，配合 exponent 0.5 左右试。`,
  powerExponent: `体感：曲线陡不陡。小于 1 时前段加速猛，大于 1 时后段才猛。
调节：调大 → 低速更稳、高速才加速；调小 → 整体更灵敏、更容易冲。
建议：新手 0.5–1.0。`,
  sigmoidMid: `体感：S 曲线的中心速度，灵敏度在这一点变化最快（正好一半）。
调节：调大 → 整体更偏“低速精细”；调小 → 更早变灵敏。
建议：新手 100–300 °/s。`,
  sigmoidWidth: `体感：过渡带宽度。越大过渡越柔和，越小越接近“开关”。
调节：调大 → 加速过程平缓；调小 → 接近阶跃，容易突兀。
建议：新手 30–120，先大后小。`,
  jumpTau: `体感：JUMP 曲线在跳变点的圆滑时间（秒），用来避免瞬间跳变。
调节：调大 → 跳变更柔和；调小 → 更接近硬切换。
建议：新手 0.5–2（默认 1.5）。`,
  rollContribution: `体感：仅在 YAW_PLUS_ROLL 空间下出现，把左右侧倾（roll）按比例混进水平转向。
调节：正值 → 侧倾时更明显转向；负值 → 反向；100% 表示完全用侧倾转向。
建议：新手 0–30%，主要靠 yaw 转向更稳。`,
  deadzone: `体感：静止死区（°/s）。低于它的转动完全不输出，用来消除手柄静止漂移。
调节：调大 → 更稳，但慢速跟枪有“门槛感”；调小 → 更跟手，但会抖。
建议：新手 0.5–1.5 °/s。`,
  steadying: `体感：慢速转动时的额外稳定，压掉小幅抖动但保留精细瞄准。
调节：调大 → 更稳、更“黏”；调小 → 更灵敏。
建议：新手 0.5–1.0 °/s。`,
  smoothTime: `体感：陀螺仪平滑窗口（秒）。越大越顺滑，但延迟越明显。
调节：调大 → 顺滑、延迟增加；调小 → 跟手、噪声更明显。
建议：新手 0–0.008 s（0.01 s 已能感觉到延迟）。`,
  smoothThreshold: `体感：只有低于这个转速时才平滑，快速甩枪不受影响。
调节：调大 → 更多场合被平滑（更稳但更迟）；调小 → 只平滑慢速段。
建议：新手 3–10，配合平滑时间微调。`,
  smoothingDecay: `体感：开启后平滑量会逐步衰减，避免持续平滑让手感发拖。
调节：开启 → 甩动后迅速恢复跟手；关闭 → 恒定平滑。
建议：开启，尤其在平滑时间大于 0 时。`,
  oneEuro: `体感：自适应滤波——慢速强平滑、快速弱平滑，兼顾防抖和跟手。
调节：开启 → 防抖更好，但参数不对会“发黏”。
建议：手抖或无线噪声明显时再开，否则关闭。`,
  oneEuroMinCutoff: `体感：静止/慢速时的平滑强度基准。越大越跟手，越小越稳。
调节：调大 → 更跟手但抖动多；调小 → 更稳但迟滞。
建议：4–10（默认 6.0）。`,
  oneEuroSpeed: `体感：速度对滤波的影响系数，越大则快速转动时越少平滑。
调节：调大 → 快转更跟手；调小 → 快转也被平滑，手感发沉。
建议：0.2–0.6（默认 0.3）。`,
  angleSnap: `体感：准星接近水平/垂直方向时自动吸附，画直线更稳。
调节：调大 → 吸附范围大，容易“卡轴”；0 为关闭。
建议：新手保持 0；2D 或绘图用途可试 3–10°。`,
  angleSnapEase: `体感：吸附过程是否平滑过渡，避免光标被突然拉直。
调节：开启 → 柔和；关闭 → 硬吸附。
建议：开启。`,
  decelBrake: `体感：转动突然减速时额外“刹车”，让准星停得更干脆、不飘。
调节：调大 → 停得更快更稳，但急停会顿；0 为关闭。
建议：新手 0.1–0.3。`,
  decelBrakeThreshold: `体感：触发刹车的转速阈值（°/s）。从高速降到它以下时才开始刹车。
调节：调大 → 更早触发（慢速也刹车，容易顿）；调小 → 只在快速甩动后刹车。
建议：新手 20–35 °/s。`,
  staticSens: `体感：固定灵敏度——每转 1° 对应固定的鼠标位移，转多少准星走多少。
调节：调大 → 整体更快；调小 → 更慢、更精细。
建议：这里填的是“倍率”，1 = 基准速度（1° 对应真实世界校准算出的位移），不是角度或校准值。新手先填 1，再按手感在 0.5–2 之间微调。
注意：上面的“真实世界校准 (RWC)”才是整体倍率，填 40 之类的值是正常的；不要把 RWC 抄到这一格，否则会放大 40 倍。`,
  stickMode: `体感：决定这个摇杆（或触摸板）在游戏里干什么——是控制光标、快速转身，还是完全不控制鼠标。
调节：这是模式切换，不是数值调节。
瞄准 (Aim)：传统摇杆，推得越远光标越快（速度控制）。
甩杆模式 (Flick Stick)：推杆方向 = 瞬间转身到该角度，随后绕圈 = 持续转向（FPS 最常用）。
仅甩杆 (Flick Only)：只保留推杆瞬间转身，绕圈不转向。
仅旋转 (Rotate Only)：只保留绕圈转向，推杆不转身。
鼠标区域 (Mouse Area)：摇杆位置映射到屏幕中心附近的圆形区域，适合菜单/光标操作。
滚轮 (Scroll Wheel)：绕圈 = 滚轮上下，适合切武器。
混合瞄准 (Hybrid Aim)：速度控制 + 鼠标式位移叠加。
无鼠标 (No Mouse)：不控制光标，只用于按键（默认）。
建议：玩 FPS 先用 甩杆模式 (Flick Stick)；玩 RPG 或日常用 瞄准 (Aim)。`,
  ringMode: `体感：决定什么时候触发“环形绑定”（LRING / RRING）——把摇杆推到一定程度就相当于按下一个键。
调节：是模式切换。OUTER（默认）= 推到外圈（接近全推）才触发，适合“全推冲刺、半推慢走”；INNER = 推到内圈就触发，适合把外圈留给旋转等其它动作。
建议：新手保持 OUTER；想做“轻推走、重推跑”时再改成 INNER。`,
  innerDeadzone: `体感：摇杆中心多大的范围算“没动”，用来过滤漂移和松手回中不准。
调节：调大 → 轻推不响应，更稳但操作变钝；调小 → 更灵敏，但静止时可能自己动。
建议：0.05–0.15（占行程比例，默认 0.15）。调到静止时准星/角色不动为止。`,
  outerDeadzone: `体感：摇杆推到多接近边缘就算“满推”，用来补偿推不满的手柄。
调节：调大 → 更容易到满推，但损失边缘行程；调小 → 保留更多行程，但可能推不满。
建议：0.05–0.15（默认 0.10）。如果发现推到底只有 90% 力度，就调大一点。`,
  padRingMode: `体感：触摸板的环形触发方式（TRING）——手指按在触摸板边缘/内侧时触发环形绑定。
调节：OUTER（默认）= 只有按在最外圈才触发；INNER = 按在内圈也触发。触摸板模式下通常保持 OUTER，避免误触。
建议：新手保持 OUTER。`,
  deviceHotplug: `体感：决定 JSM 是否自动发现“新插上的手柄”。手柄列表只显示 JSM 当前认到的设备，拔掉的手柄会消失。
调节：关掉自动检测后，新连的手柄不会自动出现，需要点「重新检测手柄」（或重启 JSM）；打开则插上即用，代价是 USB 枚举有极少量额外开销。重新检测后 JSM 会自动重新校准陀螺仪（重连会重置校准，不校准漂移会变大）。
建议：保持打开。手柄没出现在列表里时，先点「重新检测手柄」；仍没有就检查线材/接收器、以及是否被别的程序独占。`,
}

const enTips: Record<string, string> = {
  gyroSpace: `Feel: which reference frame the aim follows. LOCAL follows the controller itself (most intuitive); PLAYER_TURN ignores your character's turning; WORLD_TURN locks to world directions for the steadiest view.
Adjust: it is a mode switch, not a scale. YAW_PLUS_ROLL also mixes controller roll into horizontal aim.
Tip: start with LOCAL; use PLAYER_TURN for fast turn-and-shoot FPS; WORLD_TURN for a stable camera.`,
  rwc: `Feel: real world calibration = mouse counts per 1° of controller rotation. It sets the overall speed; wrong values feel either sluggish or slippery.
Adjust: raise it and the same wrist turn moves the cursor farther; lower it for slower, finer aim.
Tip: let "Easy real world calibration" measure it. Manual values are commonly 1–10; calibrate before tuning sensitivity.`,
  inGameSens: `Feel: tells JSM the sensitivity you use in game so the conversion stays near 1:1.
Adjust: raise it and JSM assumes a faster game, so it outputs less mouse movement; lower it for the opposite.
Tip: copy the exact in-game value (0.5, 1.0, 2.0, …) and update it when you switch games.`,
  tickTime: `Feel: how often JSM reads the controller. Smaller is more responsive but noisier and heavier on the CPU.
Adjust: 1 ms ≈ 1000 Hz is snappiest; 3 ms ≈ 333 Hz saves power and smooths things out.
Tip: pick 1 ms if your controller supports 1000 Hz; 2–3 ms on battery or wireless.`,
  counterOs: `Feel: makes JSM compensate for the Windows pointer-speed multiplier so non-raw-input games receive a consistent mouse delta.
Adjust: when the system multiplier is not 1.0× (6/11), turning it on scales JSM output by that multiplier — 0.5× makes output ×2, 1.25× makes output ÷1.25; at 6/11 it has no effect. The detected multiplier is shown live under the switch.
Tip: Raw Input games (COD BO6, CS2, Apex, OW2, …) ignore the Windows pointer speed — keep this OFF for them or your sensitivity will be off by that factor. Enable it only for games that read the system pointer speed while Windows is not at 6/11.`,
  accelCurve: `Feel: faster rotation raises sensitivity automatically — precise when slow, agile when fast. The curve is the shape of that transition.
Adjust: LINEAR is the most predictable; NATURAL/SIGMOID ease in; POWER/QUADRATIC flatten the start and spike later; JUMP steps up at a point.
Tip: start with LINEAR or NATURAL, then experiment.`,
  sensitivityRange: `Feel: Min is the sensitivity for slow motion, Max for fast flicks. Equal values mean a fixed sensitivity.
Adjust: raise Max for faster flicks; lower Min for steadier fine aim.
Tip: begin with Min = Max ≈ 1 (the base multiplier), then set Max to 1.5–3× Min once it feels stable.`,
  minThreshold: `Feel: below this speed nothing moves — a low-speed deadzone that hides drift and hand tremor.
Adjust: higher is steadier but has a "threshold" feel when starting; lower is more responsive but jittery.
Tip: 1–3 °/s for most players; raise it if the cursor drifts at rest.`,
  maxThreshold: `Feel: speed at which maximum sensitivity kicks in — the end point for LINEAR/QUADRATIC, the jump point for JUMP.
Adjust: higher needs faster flicks to top out; lower reaches the top sooner and overshoots more easily.
Tip: 100–300 °/s, tuned together with calibration and in-game sensitivity.`,
  naturalVHalf: `Feel: the NATURAL curve's halfway speed — at this rotation speed sensitivity sits midway between Min and Max.
Adjust: higher flattens the curve; lower reaches high sensitivity sooner.
Tip: 150–300 °/s (default 200); raise it for big screens or low sensitivity.`,
  powerVRef: `Feel: the POWER curve reference speed; at this speed the curve is roughly 63% of the way up.
Adjust: higher needs faster motion to accelerate; lower accelerates early.
Tip: start around 50–200 °/s with exponent near 0.5.`,
  powerExponent: `Feel: how steep the curve is. Below 1 the early part is aggressive; above 1 the late part is.
Adjust: raise it for a calmer low end; lower it for a livelier feel overall.
Tip: 0.5–1.0 for a first try.`,
  sigmoidMid: `Feel: the S-curve centre speed, where sensitivity changes fastest (halfway).
Adjust: raise it to favour slow, precise motion; lower it to get sensitive sooner.
Tip: 100–300 °/s.`,
  sigmoidWidth: `Feel: the width of the transition. Wide is gentle, narrow feels like a switch.
Adjust: wider smooths the ramp-up; narrower snaps.
Tip: 30–120, starting wide.`,
  jumpTau: `Feel: the smoothing time (seconds) applied to the JUMP step so it is not instantaneous.
Adjust: larger is softer; smaller is closer to a hard switch.
Tip: 0.5–2 (default 1.5).`,
  rollContribution: `Feel: only with YAW_PLUS_ROLL — how much controller roll is mixed into horizontal aim.
Adjust: positive turns roll into aim; negative reverses it; 100% uses roll exclusively.
Tip: 0–30% for most players; yaw-based aim is steadier.`,
  deadzone: `Feel: rest deadzone in °/s — rotation below it outputs nothing, hiding drift.
Adjust: higher is steadier but adds a notch when you start moving; lower is snappier but jitters.
Tip: 0.5–1.5 °/s.`,
  steadying: `Feel: extra stability for slow motion; damps small shakes while keeping fine aim.
Adjust: higher feels steadier and stickier; lower stays responsive.
Tip: 0.5–1.0 °/s.`,
  smoothTime: `Feel: the smoothing window in seconds. Longer is smoother but laggier.
Adjust: higher = smoother with more delay; lower = snappier with more noise.
Tip: 0–0.008 s (0.01 s is already noticeable).`,
  smoothThreshold: `Feel: smoothing only applies below this speed, so fast flicks stay untouched.
Adjust: higher smooths more situations (steadier, later); lower smooths only slow aim.
Tip: 3–10, tuned with smooth time.`,
  smoothingDecay: `Feel: lets the smoothing fade over time so the stick never feels sluggish.
Adjust: on = recovers quickly after movement; off = constant smoothing.
Tip: keep it on, especially when smooth time is above 0.`,
  oneEuro: `Feel: an adaptive filter — strong smoothing when slow, weak when fast.
Adjust: on improves stability, but wrong parameters feel sticky.
Tip: enable it if your hand or wireless link is noisy; otherwise leave it off.`,
  oneEuroMinCutoff: `Feel: the base smoothing strength at rest/slow speed. Higher is snappier, lower is steadier.
Adjust: higher = responsive but noisier; lower = smooth but laggy.
Tip: 4–10 (default 6.0).`,
  oneEuroSpeed: `Feel: how much speed influences filtering — higher means fast motion is smoothed less.
Adjust: higher keeps flicks responsive; lower makes fast motion feel heavy.
Tip: 0.2–0.6 (default 0.3).`,
  angleSnap: `Feel: snaps the cursor toward horizontal/vertical lines, making straight lines easier.
Adjust: larger snaps from farther away and can feel "stuck to axes"; 0 disables it.
Tip: 0 for most players; 3–10° for 2D or drawing use.`,
  angleSnapEase: `Feel: whether the snap eases in instead of yanking the cursor straight.
Adjust: on = smooth; off = hard snap.
Tip: keep it on.`,
  decelBrake: `Feel: extra braking when rotation suddenly slows, so the cursor stops cleanly instead of drifting.
Adjust: higher stops faster but can feel abrupt on sudden stops; 0 disables it.
Tip: 0.1–0.3 to start.`,
  decelBrakeThreshold: `Feel: the speed (°/s) at which braking starts — it engages after slowing from a faster motion.
Adjust: higher engages earlier (also at low speed, can stutter); lower only brakes after fast flicks.
Tip: 20–35 °/s.`,
  staticSens: `Feel: fixed sensitivity — a constant number of counts per degree of rotation.
Adjust: higher is faster overall; lower is slower and finer.
Tip: this is a multiplier: 1 = base speed (1° maps to the counts computed from real world calibration), not degrees and not the calibration value. Start at 1 and fine-tune between 0.5 and 2.
Note: "Real World Calibration" above is the overall multiplier — 40 or so is normal. Do not copy it into this field or the output is multiplied by 40.`,
  stickMode: `Feel: what this stick (or touchpad) does in game — drive the cursor, flick-turn, or nothing at all.
Adjust: this is a mode switch, not a scale.
Aim: classic stick — push farther, cursor moves faster (velocity control).
Flick Stick: push direction = instant turn to that angle; then rotate the stick = continuous turning (the FPS favourite).
Flick Only: keep only the instant push turn; rotating does nothing.
Rotate Only: keep only the rotate-to-turn behaviour.
Mouse Area: stick position maps to a circular area around screen centre (menus / cursor work).
Scroll Wheel: rotating scrolls the wheel (weapon switching).
Hybrid Aim: velocity control plus mouse-like displacement.
No Mouse: stick controls no cursor, keys only (default).
Tip: start with Flick Stick for FPS, Aim for RPGs and everyday use.`,
  ringMode: `Feel: when the ring bindings (LRING / RRING) fire — pushing the stick far enough counts as pressing a key.
Adjust: OUTER (default) fires near full push — good for "full push sprint, half push walk"; INNER fires already in the inner ring, leaving the outer ring free for rotation.
Tip: keep OUTER; switch to INNER only for the walk/run trick.`,
  innerDeadzone: `Feel: how large a centre zone counts as "no input" — filters drift and poor return-to-centre.
Adjust: larger is steadier but less responsive; smaller is snappier but may drift at rest.
Tip: 0.05–0.15 (fraction of travel, default 0.15). Raise until the cursor is still when you let go.`,
  outerDeadzone: `Feel: how close to the edge counts as fully pressed — compensates sticks that never reach 100%.
Adjust: larger makes full press easier but loses edge travel; smaller keeps more travel but may never hit 100%.
Tip: 0.05–0.15 (default 0.10); raise it if full push only registers ~90%.`,
  padRingMode: `Feel: how the touchpad ring (TRING) fires — pressing near the edge or anywhere inside triggers the ring binding.
Adjust: OUTER (default) needs a press on the outer edge; INNER also fires from the inner area.
Tip: keep OUTER on touchpads to avoid accidental triggers.`,
  deviceHotplug: `Feel: whether JSM automatically picks up a controller you plug in. The list only shows devices JSM currently sees — unplugged ones disappear.
Adjust: with auto-detect off, a newly connected controller will not show up until you press Scan for controllers (or restart JSM); with it on, plug and play, at a tiny USB polling cost. Scanning also recalibrates the gyro automatically (a reconnect resets calibration, which otherwise increases drift).
Tip: leave it on. If a controller is missing, press Scan for controllers first; then check the cable/receiver and whether another app has exclusive access.`,
}

export const getTip = (id: string, language: TipLanguage): string[] => {
  const source = language === 'zh' ? zhTips : enTips
  const text = source[id] ?? enTips[id]
  if (!text) return []
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}
