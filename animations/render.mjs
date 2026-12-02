// Render one composition to small mobile-friendly files in out/:
//   <name>.mp4  (H.264, plays everywhere incl. iOS Safari / WKWebView)
//   <name>.jpg  (poster frame 0)
// Usage: node render.mjs <CompositionId> <file-name>
// Copy the results into ../www/video/ once the clip is approved:  node render.mjs ... --copy
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';

const [id, name] = process.argv.slice(2);
if (!id || !name) throw new Error('usage: node render.mjs <CompositionId> <file-name> [--copy]');
const cli = ['node_modules/@remotion/cli/remotion-cli.js'];
const run = (args) => execFileSync('node', [...cli, ...args, '--log=error'], { stdio: 'inherit' });

mkdirSync('out', { recursive: true });
run(['render', id, `out/${name}.mp4`, '--codec=h264', '--crf=26', '--pixel-format=yuv420p']);
run(['still', id, `out/${name}.jpg`, '--frame=0', '--image-format=jpeg', '--jpeg-quality=85']);

if (process.argv.includes('--copy')) {
  mkdirSync('../www/video', { recursive: true });
  for (const ext of ['mp4', 'jpg']) copyFileSync(`out/${name}.${ext}`, `../www/video/${name}.${ext}`);
  console.log(`copied ${name}.* to www/video/`);
}
