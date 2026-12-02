# Jelly Drift animations

Short video clips for the game, made with [Remotion](https://remotion.dev) + Three.js
(React Three Fiber). This folder has its own `package.json`, so the game in `www/` stays
plain JS with no bundler.

| Composition | File in `www/video/` | Used in |
| --- | --- | --- |
| `EggIdle` (1.3 s loop) | `egg-idle.mp4`, `egg-idle.jpg` (poster) | first-egg pop-up, before the tap |
| `EggHatch` (2.8 s) | `egg-hatch.mp4` | first-egg pop-up; the shell bursts at frame 43 (`EGG_BURST` in `www/pets.js`) |
| `Evolve` (3 s) | `evolve.mp4` | evolution pop-up, behind the pet; the burst is at frame 57 = 1.9 s (the reveal in `showEvolution`) |
| `Confetti` (3.2 s, stacked alpha) | `confetti.mp4` | over the game on a fight win or a solo new best, drawn by `www/celebrate.js` |
| `Intro` (3.6 s) | `intro.mp4`, `intro.jpg` (poster) | on app launch (once per session, tap to skip); ends on the map's background so it fades into the map |

Look: flat pastel, toon shading with soft steps, no outlines, no glow. Clips are opaque
480×480 H.264 on the pet-circle colour `#e3f3ff`, so they play everywhere, iOS included,
and the pet is drawn by `Creatures` on top.

```sh
npm install
npm run studio                          # preview and tweak in the browser
node render.mjs EggHatch egg-hatch      # render to out/
node render.mjs EggHatch egg-hatch --copy   # ...and copy into ../www/video/
# the confetti: render Confetti to out/confetti.mp4 with --crf=26 and copy it by hand
```

**Clips over the game need transparency.** Transparent WebM doesn't play on iOS, so they are
"stacked alpha" MP4s: colour in the top half on black, the alpha mask (white on black) in the
bottom half; `www/celebrate.js` puts them back together with a small WebGL shader.
`ConfettiPreview` renders the confetti over `public/preview-bg.jpg` (a game screenshot, not
committed) for review.

If you change when the shell bursts or the evolution burst happens, update the matching time in `www/pets.js`.

Windows tip: if `npm install` fails with long-path errors (ENOENT on `esbuild.exe` or Chrome),
install in a short folder and link it in: `mklink /J node_modules C:\short\node_modules`.
`remotion.config.ts` then launches the downloaded Chrome through its real, short path.
