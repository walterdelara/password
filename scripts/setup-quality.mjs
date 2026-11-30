// The stable release already includes the verified quality-tool versions.
// Keep this command for compatibility; never regenerate the dependency graph.
import { spawnSync } from 'node:child_process';
const result = spawnSync('npm', ['ci'], { stdio: 'inherit', shell: process.platform === 'win32' });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
