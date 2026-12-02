import { Config } from '@remotion/cli/config';
import fs from 'fs';
import path from 'path';

Config.setEntryPoint('./src/index.ts');
// WebGL in headless Chrome: ANGLE works on Windows; R3F needs a real GL context.
Config.setChromiumOpenGlRenderer('angle');
Config.setConcurrency(1); // one GL context at a time keeps three.js renders stable

// Windows: if node_modules is a link to a shorter folder (to dodge the 260-char path limit),
// launch the headless Chrome that Remotion downloaded there through its real, short path.
try {
  const real = fs.realpathSync(path.join(process.cwd(), 'node_modules'));
  const root = path.join(real, '.remotion', 'chrome-headless-shell');
  for (const v of fs.readdirSync(root)) {
    const exe = path.join(root, v, 'win64', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
    if (fs.existsSync(exe)) Config.setBrowserExecutable(exe);
  }
} catch {
  /* no downloaded browser yet: Remotion fetches one on first render */
}
