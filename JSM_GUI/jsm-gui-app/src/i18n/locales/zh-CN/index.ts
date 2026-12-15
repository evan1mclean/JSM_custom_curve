import common from './common'
import app from './app'
import gyro from './gyro'
import keymap from './keymap'
import profile from './profile'
import sticks from './sticks'
import help from './help'

/**
 * zh-CN dictionary. Later files win on duplicate keys, so shared vocabulary
 * lives in `common` and domain files only override when a term genuinely means
 * something different in that context.
 */
const zhCN: Record<string, string> = {
  ...common,
  ...app,
  ...gyro,
  ...keymap,
  ...profile,
  ...sticks,
  ...help,
}

export default zhCN
