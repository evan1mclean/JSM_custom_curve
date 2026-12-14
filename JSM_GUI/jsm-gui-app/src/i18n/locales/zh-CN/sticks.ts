/**
 * Stick editing vocabulary (deadzones, ring modes, flick stick, aim modes).
 * Keys are the original English strings (see src/i18n/index.ts).
 */
const sticks: Record<string, string> = {
  // Left/Right stick mode dropdown (src/constants/sticks.ts).
  // JSM mode tokens (NO_MOUSE, AIM, FLICK, …) stay untranslated — only the
  // labels shown next to them are Chinese.
  'No Mouse': '无鼠标 (No Mouse)',
  'Aim': '瞄准 (Aim)',
  'Flick Stick': '甩杆模式 (Flick Stick)',
  'Flick Only': '仅甩杆 (Flick Only)',
  'Rotate Only': '仅旋转 (Rotate Only)',
  'Mouse Area': '鼠标区域 (Mouse Area)',
  'Scroll Wheel': '滚轮 (Scroll Wheel)',
  'Hybrid Aim': '混合瞄准 (Hybrid Aim)',
  'Inner Ring': '内环 (Inner Ring)',
  'Outer Ring': '外环 (Outer Ring)',
}

export default sticks
