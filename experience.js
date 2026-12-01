// Work Experience: a culture of neurons behind the page, drawn like a fluorescence
// micrograph and pixelated. The cells are scattered at random (a new arrangement on
// every visit) and their neurites keep branching until they fill the page. They are
// only a background: nothing to hover or click. They grow around the menu, the
// headings and the logos, so everything stays readable. No line ever touches another:
// each new piece is checked against everything already drawn before it is kept.
// Now and then a cell fires an action potential by itself.
(function () {
  const page = document.querySelector(".wrap");
  if (!page || !document.querySelector(".xp-page")) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let spots = [], walls = [];

  /* ---------------- where the cells sit ---------------- */

  // a tiny seeded random; the seed is picked once per visit, so the scatter stays put
  // while you are on the page (even through a resize) and is new the next time
  const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const SEED = 1 + Math.floor(Math.random() * 2147483000);

  // everything the neurons must leave clear, in page coordinates: the menu, the headings
  // and the square halo around each place
  function measure() {
    const add = (r, pad) => walls.push({ l: r.left + scrollX - pad, t: r.top + scrollY - pad, r: r.right + scrollX + pad, b: r.bottom + scrollY + pad });
    walls = [];
    document.querySelectorAll(".side nav").forEach(el => add(el.getBoundingClientRect(), 8));
    document.querySelectorAll(".xp").forEach(el => add(el.getBoundingClientRect(), 1));   // the square halos
    document.querySelectorAll(".xp-title, .xp-page h2").forEach(el => {
      const words = document.createRange(); words.selectNodeContents(el);
      [...words.getClientRects()].forEach(r => add(r, 4));
    });
  }

  // scatter the cells at random over the page, clear of the walls and of each other
  function scatter() {
    const R = rand(SEED), room = 32;
    const N = Math.max(8, Math.min(18, Math.round(W * H / 90000)));
    for (let gap = 230; gap > 60; gap *= 0.9) {
      spots = [];
      for (let tries = 0; tries < 4000 && spots.length < N; tries++) {
        const p = { x: 20 + R() * (W - 40), y: 20 + R() * (H - 40) };
        if (walls.some(w => p.x > w.l - room && p.x < w.r + room && p.y > w.t - room && p.y < w.b + room)) continue;
        if (spots.every(q => Math.hypot(p.x - q.x, p.y - q.y) >= gap)) spots.push(p);
      }
      if (spots.length === N) break;
    }
  }

  let lastW = -1, lastH = -1;
  function layout() {
    W = document.documentElement.clientWidth; H = Math.max(innerHeight, page.offsetHeight);
    if (W === lastW && H === lastH) return;     // nothing moved: keep the culture as it is
    lastW = W; lastH = H;
    measure();
    scatter();
    build();
  }

  /* ---------------- growing the network ---------------- */

  const P = 2;                                // one art pixel = 2 screen pixels
  const cv = document.createElement("canvas");
  cv.className = "xp-neurons"; cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const ctx = cv.getContext("2d");
  const low = document.createElement("canvas"), L = low.getContext("2d");      // drawn small, shown big
  const still = document.createElement("canvas"), S = still.getContext("2d");  // nuclei + the far neurites, drawn once
  let W = 0, H = 0, somas = [], near = [], far = [];
  const NEAR = 120;                           // neurites closer than this to their cell sway; the rest hold still

  // occupancy grid over the whole page: 3px cells, each remembers which neuron took it.
  // A neurite keeps 3px from its own cell's lines and 6px from anyone else's.
  const G = 3, WALL = 254;
  let grid, gw, gh;
  const cellAt = (x, y) => { const i = Math.floor(x / G), j = Math.floor(y / G); return i < 0 || j < 0 || i >= gw || j >= gh ? -1 : j * gw + i; };
  function free(x, y, me) {
    const i = Math.floor(x / G), j = Math.floor(y / G);
    if (i < 2 || j < 2 || i >= gw - 2 || j >= gh - 2) return false;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const v = grid[(j + dj) * gw + i + di];
      if (v && (v !== me + 1 || (Math.abs(di) <= 1 && Math.abs(dj) <= 1))) return false;
    }
    return true;
  }
  function mark(a, b, me) {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.5));
    for (let k = 0; k <= n; k++) { const c = cellAt(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n); if (c >= 0) grid[c] = me + 1; }
  }
  function clear(a, b, skip, me) {            // can a segment go from a to b without touching anything?
    const len = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(len / 1.5));
    for (let k = 0; k <= n; k++) if ((k === n || k * len / n >= skip) && !free(a.x + (b.x - a.x) * k / n, a.y + (b.y - a.y) * k / n, me)) return false;
    return true;
  }
  function disc(c, r, me) {
    for (let y = c.y - r; y <= c.y + r; y += G) for (let x = c.x - r; x <= c.x + r; x += G)
      if (Math.hypot(x - c.x, y - c.y) <= r) { const k = cellAt(x, y); if (k >= 0) grid[k] = me + 1; }
  }
  function wall(r) {                          // keep neurites out of a rectangle
    for (let y = r.t; y <= r.b; y += G) for (let x = r.l; x <= r.r; x += G) { const k = cellAt(x, y); if (k >= 0) grid[k] = WALL; }
  }

  function build() {
    const dpr = window.devicePixelRatio || 1;
    cv.style.width = W + "px"; cv.style.height = H + "px";
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    low.width = still.width = Math.ceil(W / P); low.height = still.height = Math.ceil(H / P);
    gw = Math.ceil(W / G); gh = Math.ceil(H / G); grid = new Uint8Array(gw * gh);
    const R0 = W > 1000 ? 16 : 13;
    const R = rand(SEED + 7);
    const segs = [];

    walls.forEach(wall);

    // the cell bodies: lumpy blobs, each with its own wobble
    somas = spots.map(p => ({
      x: p.x, y: p.y, r: R0 * (0.9 + R() * 0.25), ph: R() * 6.28, lob: [R() * 6.28, R() * 6.28, R() * 6.28], hot: 0, fired: -1, reach: 0
    }));
    somas.forEach((s, i) => disc(s, s.r + 3, i));

    // then the neurites, a step at a time, taking turns, until there is no room left on the page
    const tips = somas.map(() => []);
    somas.forEach((s, i) => {
      const seeds = W > 700 ? 13 : 9;
      for (let k = 0; k < seeds; k++) {
        const a = (k + R() * 0.7) * 6.283 / seeds + s.ph, ax = Math.cos(a), ay = Math.sin(a);
        const out = { x: s.x + ax * (s.r + 9), y: s.y + ay * (s.r + 9) }, start = { x: s.x + ax * (s.r + 15), y: s.y + ay * (s.r + 15) };
        if (!clear(out, start, 0, i)) continue;
        mark(out, start, i);
        segs.push({ a: { x: s.x + ax * s.r * 0.8, y: s.y + ay * s.r * 0.8 }, b: start, w: 2.4, d: 0, own: i });
        tips[i].push({ x: start.x, y: start.y, a, w: 2, d: 15, depth: 0 });
      }
    });
    for (let round = 0, any = true; any && round < 3000; round++) {
      any = false;
      tips.forEach((list, i) => {
        const next = [];
        list.forEach(t => {
          let placed = false;
          for (let tries = 0; tries < 5 && !placed; tries++) {
            const a = t.a + (R() - 0.5) * (0.45 + tries * 0.55), step = 7 + R() * 4;
            const b = { x: t.x + Math.cos(a) * step, y: t.y + Math.sin(a) * step };
            if (!clear(t, b, 6, i)) continue;     // skip the first 6px: that is where it joins its own line
            mark(t, b, i);
            segs.push({ a: { x: t.x, y: t.y }, b, w: t.w, d: t.d, own: i });
            Object.assign(t, { x: b.x, y: b.y, a, w: Math.max(0.7, t.w * 0.97), d: t.d + step });
            placed = true;
          }
          if (!placed) return;                // boxed in: this branch stops here
          next.push(t);
          if (t.depth < 14 && R() < 0.17) {    // fork, so the branches spread into every gap
            const side = R() < 0.5 ? -1 : 1;
            next.push({ x: t.x, y: t.y, a: t.a + side * (0.5 + R() * 0.6), w: Math.max(0.7, t.w * 0.8), d: t.d, depth: t.depth + 1 });
            t.a -= side * 0.2; t.depth++;
          }
        });
        tips[i] = next;
        if (next.length) any = true;
      });
    }
    // near neurites sway a little (tips most, never more than 1.2px); the far ones hold still
    segs.forEach(s => {
      s.sw = Math.min(1, s.d / NEAR) * 1.2;
      s.ph = (s.a.x * 0.013 + s.a.y * 0.017) % 6.28;
      s.len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
      somas[s.own].reach = Math.max(somas[s.own].reach, s.d + s.len);
    });
    near = segs.filter(s => s.d < NEAR);
    far = segs.filter(s => s.d >= NEAR);
    somas.forEach((s, i) => { s.segs = segs.filter(g => g.own === i); });   // each cell's branches, for its action potential
    paintStill();
    draw(performance.now());                  // show it straight away, not on the next frame
  }

  /* ---------------- drawing ---------------- */

  const BUCKETS = 8;
  const tint = k => `rgb(255,${Math.round(228 - 178 * k)},${Math.round(160 - 115 * k)})`;   // yellow at the cell, red at the tips
  const shade = s => Math.min(1, s.d / 85);
  const sway = (p, s, t) => ({ x: p.x + Math.sin(t * 0.0011 + s.ph) * s.sw, y: p.y + Math.cos(t * 0.0009 + s.ph * 1.3) * s.sw });
  const moves = s => s.d < NEAR;
  const toLow = g => g.setTransform(1 / P, 0, 0, 1 / P, 0, 0);

  // neurites, batched by colour: a wide faint glow pass, then the bright core
  function strokeAll(g, list, t) {
    const buckets = Array.from({ length: BUCKETS }, () => ({ glow: new Path2D(), core: [] }));
    list.forEach(s => {
      const b = buckets[Math.min(BUCKETS - 1, Math.floor(shade(s) * BUCKETS))];
      const a = t === null ? s.a : sway(s.a, s, t), e = t === null ? s.b : sway(s.b, s, t);
      b.glow.moveTo(a.x, a.y); b.glow.lineTo(e.x, e.y);
      b.core.push(a, e, s.w);
    });
    g.lineCap = "round";
    g.strokeStyle = "rgba(255,90,45,.2)"; g.lineWidth = 3.4;
    buckets.forEach(b => g.stroke(b.glow));
    buckets.forEach((b, i) => {
      g.strokeStyle = tint(i / (BUCKETS - 1));
      for (let k = 0; k < b.core.length; k += 3) {
        g.lineWidth = Math.max(1, b.core[k + 2] * 0.9);
        g.beginPath(); g.moveTo(b.core[k].x, b.core[k].y); g.lineTo(b.core[k + 1].x, b.core[k + 1].y); g.stroke();
      }
    });
  }

  // the parts that never move: nuclei in the dish, and every far-flung neurite
  function paintStill() {
    const R = rand(777);
    S.setTransform(1, 0, 0, 1, 0, 0);
    S.clearRect(0, 0, still.width, still.height);
    toLow(S);
    const count = Math.round(W * H / 1500);
    for (let k = 0; k < count; k++) {
      const x = R() * W, y = R() * H, r = 1.6 + R() * 2.6;
      const hue = R() < 0.14 ? "rgba(255,70,110," : R() < 0.5 ? "rgba(130,90,255," : "rgba(80,100,255,";
      S.fillStyle = hue + (0.18 + R() * 0.26) + ")";
      S.beginPath(); S.ellipse(x, y, r, r * (0.7 + R() * 0.3), R() * 3, 0, 6.29); S.fill();
    }
    strokeAll(S, far, null);
  }

  // a cell body: a lumpy blob lit from the upper left so it reads as round
  function soma(s, t) {
    const breathe = 1 + 0.05 * Math.sin(t * 0.0016 + s.ph), hot = s.hot;
    const r = s.r * breathe * (1 + 0.12 * hot);
    const halo = L.createRadialGradient(s.x, s.y, r * 0.5, s.x, s.y, r * (2.4 + hot));
    halo.addColorStop(0, `rgba(255,150,70,${0.35 + 0.35 * hot})`); halo.addColorStop(1, "rgba(255,90,40,0)");
    L.fillStyle = halo; L.beginPath(); L.arc(s.x, s.y, r * (2.4 + hot), 0, 6.29); L.fill();
    L.beginPath();
    for (let k = 0; k <= 36; k++) {
      const a = k / 36 * 6.283;
      const q = r * (1 + 0.13 * Math.sin(3 * a + s.lob[0] + t * 0.0007) + 0.08 * Math.sin(5 * a + s.lob[1]) + 0.05 * Math.sin(2 * a + s.lob[2] - t * 0.0005));
      k ? L.lineTo(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q) : L.moveTo(s.x + Math.cos(a) * q, s.y + Math.sin(a) * q);
    }
    const body = L.createRadialGradient(s.x - r * 0.38, s.y - r * 0.42, r * 0.08, s.x, s.y, r * 1.15);
    body.addColorStop(0, hot > 0.5 ? "#ffffff" : "#fff8e0");
    body.addColorStop(0.3, "#ffd88a");
    body.addColorStop(0.7, "#ff9446");
    body.addColorStop(1, "#b53a20");
    L.fillStyle = body; L.fill();
    // the nucleus, a faint shadow sitting low and to the right
    L.fillStyle = `rgba(170,70,40,${0.35 - 0.2 * hot})`;
    L.beginPath(); L.ellipse(s.x + r * 0.18, s.y + r * 0.2, r * 0.36, r * 0.3, 0.4, 0, 6.29); L.fill();
  }

  // an action potential: a front of bright pixels running out along every branch at once
  const SPEED = 0.42;                         // px per ms
  function spike(s, now, t) {
    const front = (now - s.fired) * SPEED;
    if (front > s.reach + 30) { s.fired = -1; return; }
    const fade = Math.max(0.35, 1 - front / (s.reach + 30) * 0.65);
    L.save(); L.setTransform(1, 0, 0, 1, 0, 0);
    s.segs.forEach(g => {
      if (front < g.d || front > g.d + g.len) return;
      const f = (front - g.d) / (g.len || 1);
      const a = moves(g) ? sway(g.a, g, t) : g.a, b = moves(g) ? sway(g.b, g, t) : g.b;
      const x = Math.round((a.x + (b.x - a.x) * f) / P), y = Math.round((a.y + (b.y - a.y) * f) / P);
      L.globalAlpha = 0.45 * fade; L.fillStyle = "#ff9a4a"; L.fillRect(x - 2, y - 2, 4, 4);   // a hard-edged halo
      L.globalAlpha = fade; L.fillStyle = "#fffbe8"; L.fillRect(x - 1, y - 1, 2, 2);          // the hot core
    });
    L.restore();
  }

  function draw(now) {
    const t = calm ? 0 : now;
    L.setTransform(1, 0, 0, 1, 0, 0);
    L.clearRect(0, 0, low.width, low.height);
    L.drawImage(still, 0, 0);
    toLow(L);
    strokeAll(L, near, t);
    somas.forEach(s => { if (s.fired >= 0) spike(s, now, t); });
    somas.forEach(s => soma(s, t));
    // blow the small picture up with hard pixel edges
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(low, 0, 0, low.width * P * cv.width / W, low.height * P * cv.height / H);
  }

  /* ---------------- motion ---------------- */

  // every couple of seconds one resting cell fires and glows for a moment
  let nextFire = 1500;
  function rest(now) {
    if (calm || now < nextFire) return;
    nextFire = now + 1800 + Math.random() * 2600;
    const s = somas[Math.floor(Math.random() * somas.length)];
    if (s && s.fired < 0) s.fired = now;
  }

  let last = 0;
  function tick(now) {
    if (!calm) requestAnimationFrame(tick);      // reduced motion: one still picture
    if (now - last < 33) return;              // 30 frames a second is plenty
    last = now;
    rest(now);
    somas.forEach(s => { s.hot += ((s.fired >= 0 && now - s.fired < 350 ? 0.8 : 0) - s.hot) * 0.2; });
    draw(now);
  }

  let wait = 0;
  const later = () => { clearTimeout(wait); wait = setTimeout(layout, 120); };
  new ResizeObserver(later).observe(page);
  addEventListener("resize", later);
  addEventListener("load", () => { lastW = -1; layout(); });   // logos and font are in: measure again
  layout();
  requestAnimationFrame(tick);
})();
