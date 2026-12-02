/* Jelly Drift — win celebration: pastel confetti over the game.
 *
 * The clip (video/confetti.mp4, made in animations/) is a "stacked alpha" MP4: colour in
 * the top half, the alpha mask in the bottom half. A plain MP4 plays everywhere, iOS
 * included (transparent WebM does not), and this small WebGL shader puts the two halves
 * back together on a see-through canvas laid over the game. If WebGL or the video isn't
 * available, or the player prefers reduced motion, nothing is shown: the game's own
 * sparkle burst is the fallback.
 *
 * Celebrate.play() — start (from the beginning); Celebrate.stop() — hide at once.
 */
(function () {
  const SRC = 'video/confetti.mp4';
  const ASPECT = 432 / 768; // width / height of one half of the clip
  let video = null, canvas = null, gl = null, uScale = null, raf = 0, failed = false;

  const VERT = 'attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }';
  // colour from the top half, alpha from the bottom half; the colour is already
  // premultiplied (drawn on black), which is what the canvas expects
  const FRAG = 'precision mediump float; varying vec2 uv; uniform sampler2D t; uniform vec2 s;' +
    'void main() { vec2 q = 0.5 + (uv - 0.5) * s;' +
    ' vec3 c = texture2D(t, vec2(q.x, q.y * 0.5)).rgb; float a = texture2D(t, vec2(q.x, 0.5 + q.y * 0.5)).r;' +
    ' gl_FragColor = vec4(min(c, vec3(a)), a); }';

  function setup() {
    if (video || failed) return !failed;
    try {
      canvas = document.createElement('canvas');
      canvas.id = 'celebrate';
      canvas.setAttribute('aria-hidden', 'true');
      gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) throw new Error('no webgl');
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('shader');
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uScale = gl.getUniformLocation(prog, 's');
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, k, v);

      video = document.createElement('video');
      video.muted = true; video.playsInline = true; video.preload = 'auto';
      video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
      video.addEventListener('error', () => { failed = true; stop(); });
      video.src = SRC;
      document.body.appendChild(canvas);
      return true;
    } catch (e) {
      failed = true;
      if (canvas && canvas.parentNode) canvas.remove();
      return false;
    }
  }

  // lay the canvas over the game and crop the clip to cover it
  function place() {
    const game = document.getElementById('game');
    const r = game.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    Object.assign(canvas.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const a = r.width / r.height;
    gl.uniform2f(uScale, a > ASPECT ? 1 : a / ASPECT, a > ASPECT ? ASPECT / a : 1);
  }

  function frame() {
    if (!video || video.paused || video.ended) return stop();
    if (video.readyState >= 2) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    raf = requestAnimationFrame(frame);
  }

  function play() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!setup()) return;
    cancelAnimationFrame(raf);
    place();
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    canvas.classList.add('on');
    video.currentTime = 0;
    const p = video.play();
    const go = () => { raf = requestAnimationFrame(frame); };
    if (p && p.then) p.then(go, stop); else go();
  }

  function stop() {
    cancelAnimationFrame(raf);
    if (video) video.pause();
    if (canvas) canvas.classList.remove('on');
  }

  // load the clip early (it's small) so a win plays it straight away
  window.addEventListener('load', () => setTimeout(() => {
    if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) setup();
  }, 1500));

  window.Celebrate = { play, stop };
})();
