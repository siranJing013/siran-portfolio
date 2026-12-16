(function(){const params = new URLSearchParams(location.search);
/* ---------- pale cloud background ---------- */
(function () {
  const cv = document.getElementById("bg");
  const ctx = cv.getContext("2d");
  const SW = 240, SH = 150;
  const small = document.createElement("canvas");
  small.width = SW; small.height = SH;
  const sctx = small.getContext("2d");
  const img = sctx.createImageData(SW, SH);

  // smooth value noise
  function hash(x, y, s) {
    let n = x * 374761393 + y * 668265263 + s * 1442695041;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }
  const sm = t => t * t * (3 - 2 * t);
  function noise(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = sm(x - xi), yf = sm(y - yi);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return (a + (b - a) * xf) * (1 - yf) + (c + (d - c) * xf) * yf;
  }
  function fbm(x, y, s) {
    return 0.6 * noise(x, y, s) + 0.3 * noise(x * 2.1, y * 2.1, s + 7) + 0.1 * noise(x * 4.3, y * 4.3, s + 13);
  }

  const base = [248, 248, 251];
  // tinted colours of the accepted pale spectrum (kept light)
  const sources = [
    { c: [214, 226, 250], ax: 0.00, ay: 0.00, ph: 0.0 },   // blue, top-left
    { c: [250, 214, 228], ax: 1.00, ay: 0.00, ph: 1.7 },   // pink, top-right
    { c: [208, 236, 222], ax: 1.00, ay: 1.00, ph: 3.1 },   // green, bottom-right
    { c: [220, 208, 250], ax: 0.00, ay: 1.00, ph: 4.6 },   // lilac, bottom-left
  ];

  const PERIOD = 20; // seconds for one gather -> spread -> gather cycle, repeating
  function draw(t) {
    const W = window.innerWidth, H = window.innerHeight;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const aspect = W / H;
    const cyc = 0.5 - 0.5 * Math.cos((t / PERIOD) * Math.PI * 2); // 0 gathered, 1 spread
    const spread = sm(cyc);
    const d = img.data;
    for (let j = 0; j < SH; j++) {
      const v = j / (SH - 1);
      for (let i = 0; i < SW; i++) {
        const u = i / (SW - 1);
        // domain warp gives cloud / water edges
        const wx = (fbm(u * 2.2 * aspect + t * 0.012, v * 2.2, 3) - 0.5) * 0.22;
        const wy = (fbm(u * 2.2 * aspect, v * 2.2 - t * 0.010, 9) - 0.5) * 0.22;
        let r = base[0], g = base[1], b = base[2];
        for (const s of sources) {
          const dx = (u + wx - s.ax) * aspect, dy = (v + wy - s.ay);
          const dist = Math.sqrt(dx * dx + dy * dy);
          const breathe = 0.05 * Math.sin(t * 0.21 + s.ph);
          const radius = 0.44 + spread * 1.62 + breathe;
          let m = 1 - dist / radius;
          m = Math.max(0, Math.min(1, m));
          m = sm(m);
          // texture inside the cloud: wisps of density
          const tex = 0.78 + 0.44 * (fbm(u * 3.4 * aspect + s.ph, v * 3.4 + t * 0.015 * (s.ph + 1), 21) - 0.5) * 2;
          const strength = 0.95 + 0.05 * spread;
          const a = Math.min(1, m * tex * strength);
          r += (s.c[0] - r) * a;
          g += (s.c[1] - g) * a;
          b += (s.c[2] - b) * a;
        }
        // overall light veil when spread, like vapour filling the room
        const veil = spread * 0.50;
        const vc = [222, 222, 242];
        r += (vc[0] - r) * veil;
        g += (vc[1] - g) * veil;
        b += (vc[2] - b) * veil;
        // keep the deepest tone light
        r = Math.max(r, 214); g = Math.max(g, 212); b = Math.max(b, 226);
        const k = (j * SW + i) * 4;
        d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
      }
    }
    sctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, W, H);
  }

  // The background runs on its own wall clock from page load (performance.now()),
  // never on scroll, wheel or pointer. ?t=<seconds> only freezes one frame for screenshots.
  const fixedT = params.get("t");
  if (fixedT != null) { draw(Number(fixedT)); window.addEventListener("resize", () => draw(Number(fixedT))); return; }
  const start = performance.now();
  let last = -1;
  function loop(now) {
    const t = (now - start) / 1000;
    if (t - last > 1 / 30) { draw(t); last = t; }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.addEventListener("resize", () => draw((performance.now() - start) / 1000));
})();

})();
