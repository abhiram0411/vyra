import { spawnSync } from 'node:child_process'

// A distro launcher can exist without its browser binary in a minimal image.
const system = '/usr/bin/chromium'
export const executablePath =
  process.env.VYRA_CHROMIUM_PATH ||
  (spawnSync(system, ['--version'], { timeout: 5000 }).status === 0 ? system : undefined)
