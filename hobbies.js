// Hobbies: one small interactive widget per hobby. Each entry in W gets its card and
// returns { tick(t, dt), poke(x, y), move(x, y), leave() }, all optional. x and y are in the
// card's own units: 300 x 300 for a square card, 618 x 300 for a wide one.
(function () {
  const INK = "#14161f", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const svg = (card, body, w = 300) => {
    card.art.innerHTML = `<svg viewBox="0 0 ${w} 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
    return s => card.art.querySelector(s);
  };
  const set = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  const bg = (card, c, ink) => { card.style.setProperty("--c", c); if (ink) card.style.setProperty("--ink", ink); };
  const W = {};

  /* ---------- coffee: illy red, a white cup, one good shot ---------- */
  W.coffee = card => {
    bg(card, "#e2001a");
    const $ = svg(card, `
      <circle cx="150" cy="170" r="118" fill="#c80017"/>
      <rect x="112" y="52" width="76" height="20" rx="4" fill="#2a2a2e"/><rect x="128" y="72" width="44" height="12" rx="3" fill="#4a4a50"/><path d="M138 84v9M162 84v9" stroke="#2a2a2e" stroke-width="7" stroke-linecap="round"/>
      <path class="s1" d="M138 96V96M162 96V96" stroke="#5a2c12" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="150" cy="242" rx="92" ry="16" fill="#fff"/><ellipse cx="150" cy="239" rx="62" ry="9" fill="#e9e9ec"/>
      <circle cx="213" cy="176" r="22" fill="none" stroke="#fff" stroke-width="11"/>
      <clipPath id="cupIn"><path d="M98 140H202Q202 226 150 230Q98 226 98 140Z"/></clipPath>
      <path d="M88 132H212Q212 238 150 240Q88 238 88 132Z" fill="#fff"/>
      <g clip-path="url(#cupIn)"><rect x="90" y="132" width="120" height="110" fill="#efeff1"/><g class="lvl"><rect x="90" y="0" width="120" height="140" fill="#2b1409"/><rect x="90" y="0" width="120" height="13" fill="#c98a45"/><path d="M90 13q15 7 30 0t30 0 30 0 30 0" fill="none" stroke="#8a5220" stroke-width="3"/></g></g>
      <rect x="128" y="168" width="44" height="44" rx="3" fill="#e2001a"/><text x="150" y="197" font-size="21" font-weight="600" fill="#fff" text-anchor="middle">illy</text>
      <g class="steam" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0"><path d="M124 122q-9-11 0-22t0-22"/><path d="M150 122q-9-11 0-22t0-22"/><path d="M176 122q-9-11 0-22t0-22"/></g>`);
    const s1 = $(".s1"), lvl = $(".lvl"), steam = $(".steam");
    let fill = 0, pour = false, shots = 0, sip = 0;
    card.say("Pull a shot");
    return {
      poke() {
        if (pour) return;
        if (fill > 0.5) { sip = 1; pour = false; card.say("Gone in three sips"); return; }
        pour = true; card.say("Extracting: 9 bars, 93°C");
      },
      tick(t, dt) {
        if (pour) { fill += dt / 4200; if (fill >= 0.86) { pour = false; shots++; card.say(`Shot no. ${shots}. Click to drink it.`); } }
        if (sip) { fill -= dt / 900; if (fill <= 0) { fill = 0; sip = 0; card.say("Another?"); } }
        const y = 230 - fill * 84;
        lvl.setAttribute("transform", `translate(0 ${y})`);
        s1.setAttribute("d", pour ? `M138 96V${y + 4}M162 96V${y + 4}` : "M138 96V96M162 96V96");
        steam.setAttribute("opacity", !pour && fill > .5 ? .5 + .3 * Math.sin(t / 300) : 0);
        steam.setAttribute("transform", `translate(${3 * Math.sin(t / 500)} ${-4 * Math.abs(Math.sin(t / 900))})`);
      }
    };
  };

  /* ---------- biking: a red Schwinn; click to pedal ---------- */
  W.bike = card => {
    bg(card, "#f3e7cf", "#3a1d16");
    const wheel = (c, x) => `<g class="${c}" transform="translate(${x} 214)"><circle r="44" fill="none" stroke="#1d1d22" stroke-width="5"/><circle r="39" fill="none" stroke="#c9ccd3" stroke-width="3"/><g class="spk">${Array.from({ length: 14 }, (_, i) => `<path d="M0 0L${38 * Math.cos(i * .4488)} ${38 * Math.sin(i * .4488)}" stroke="#a9adb7" stroke-width="1"/>`).join("")}<circle cx="30" cy="0" r="2.5" fill="#d01f2e"/></g><circle r="5" fill="#1d1d22"/></g>`;
    const $ = svg(card, `
      <circle cx="520" cy="84" r="34" fill="#f2b632"/>
      <g class="h1"><path d="M-40 230Q60 130 170 200T390 180T620 190T860 180T1080 200T1300 190V300H-40Z" fill="#c8d8a8"/></g>
      <g class="h2">${Array.from({ length: 14 }, (_, i) => `<g transform="translate(${i * 95 + 20} 226)"><path d="M0 0V-30" stroke="#6b4a2b" stroke-width="5"/><ellipse cy="-46" rx="${16 + i * 7 % 9}" ry="26" fill="${["#6fa552", "#4f8f45", "#87b457"][i % 3]}"/></g>`).join("")}</g>
      <rect y="226" width="618" height="80" fill="#4a4d57"/><g class="rd">${Array.from({ length: 16 }, (_, i) => `<rect x="${i * 90}" y="270" width="46" height="5" fill="#f3e7cf"/>`).join("")}</g>
      ${wheel("w1", 232)}${wheel("w2", 388)}
      <g class="legB"></g>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M232 214L276 138L366 132L388 214M276 138L302 214L366 144M232 214H302" stroke="#8e1019" stroke-width="11"/><path d="M232 214L276 138L366 132L388 214M276 138L302 214L366 144M232 214H302" stroke="#d01f2e" stroke-width="7.5"/>
      <path d="M366 132L360 112L386 108Q400 112 392 126" stroke="#1d1d22" stroke-width="5"/><path d="M276 138L270 120" stroke="#c9ccd3" stroke-width="5"/><path d="M256 118H288" stroke="#1d1d22" stroke-width="8"/></g>
      <text x="0" y="0" transform="translate(296 134.5) rotate(-3.8)" font-size="11.5" font-weight="700" font-style="italic" fill="#fff" letter-spacing=".8">Schwinn</text>
      <g transform="translate(302 214)"><circle r="15" fill="none" stroke="#c9ccd3" stroke-width="4"/><g class="crk"></g></g>
      <path d="M270 112L338 70" stroke="#1d5a3c" stroke-width="30" stroke-linecap="round"/><path d="M336 70L360 92L386 106" stroke="#1d5a3c" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="386" cy="107" r="7" fill="#a3683f"/>
      <circle cx="358" cy="46" r="19" fill="#a3683f"/><path d="M336 46Q338 18 362 22Q382 26 380 44Z" fill="#fff" stroke="#1d1d22" stroke-width="2"/><path d="M346 27l20 12M356 22l18 14" stroke="#d01f2e" stroke-width="3"/><circle cx="368" cy="49" r="6.5" fill="#dff3ff" stroke="#1d1d22" stroke-width="2"/>
      <g class="legA"></g>
      <g transform="translate(88 136)"><circle r="46" fill="#fffaf0" stroke="#3a1d16" stroke-width="4"/><path class="ndl" d="M0 6L0-33" stroke="#d01f2e" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="#3a1d16"/><text class="mph" y="30" font-size="15" font-weight="600" text-anchor="middle" fill="#3a1d16">0</text></g>`, 618);
    const spk = card.art.querySelectorAll(".spk"), h1 = $(".h1"), h2 = $(".h2"), rd = $(".rd"), ndl = $(".ndl"), mph = $(".mph"), A = $(".legA"), B = $(".legB"), crk = $(".crk");
    let v = 6, x = 0, miles = 0, spin = 0;
    const leg = (a, c) => {                       // hip to pedal, knee bent forward
      const hx = 272, hy = 120, fx = 302 + 22 * Math.cos(a), fy = 214 + 22 * Math.sin(a), d = Math.hypot(fx - hx, fy - hy), L = 64;
      const m = Math.sqrt(Math.max(0, L * L - d * d / 4)), kx = (hx + fx) / 2 + m * (fy - hy) / d, ky = (hy + fy) / 2 - m * (fx - hx) / d;
      return `<path d="M${hx} ${hy}L${kx} ${ky}" stroke="#22252e" stroke-width="17" stroke-linecap="round"/><path d="M${kx} ${ky}L${fx} ${fy - 4}" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M${fx - 6} ${fy}H${fx + 13}" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
    };
    card.say("Click to pedal");
    return {
      poke() { v = Math.min(34, v + 5); },
      tick(t, dt) {
        v = Math.max(0, v - dt * .0016 * (1 + v / 22)); if (calm) v = Math.min(v, 1);
        const step = v * dt * .011; x += step; spin += step / 44; miles += v * dt / 3.6e6;
        spk.forEach(s => s.setAttribute("transform", `rotate(${spin * 57.3})`));
        h1.setAttribute("transform", `translate(${-(x * .08 % 440)} 0)`); h2.setAttribute("transform", `translate(${-(x * .4 % 285)} 0)`); rd.setAttribute("transform", `translate(${-(x % 90)} 0)`);
        const a = spin * .55; A.innerHTML = leg(a, "#a3683f"); B.innerHTML = leg(a + Math.PI, "#7d4d2d");
        crk.innerHTML = `<path d="M${-22 * Math.cos(a)} ${-22 * Math.sin(a)}L${22 * Math.cos(a)} ${22 * Math.sin(a)}" stroke="#2a2a30" stroke-width="5" stroke-linecap="round"/>`;
        ndl.setAttribute("transform", `rotate(${-120 + v * 7})`); mph.textContent = Math.round(v) + " mph";
        if (miles > .004) card.say(v > 28 ? "Sprint finish!" : `${(miles * 10).toFixed(1)} miles today`);
      }
    };
  };

  /* ---------- baking: build a tiramisu ---------- */
  W.tiramisu = card => {
    bg(card, "#f7e6cf", "#4a2512");
    const lady = y => Array.from({ length: 6 }, (_, i) => `<rect x="${62 + i * 30}" y="${y}" width="28" height="24" rx="11" fill="#e3b06f" stroke="#b57a38" stroke-width="2"/><path d="M${68 + i * 30} ${y + 8}h14" stroke="#f6d8a2" stroke-width="3" stroke-linecap="round"/>`).join("");
    const cream = y => `<path d="M58 ${y}q12-9 24 0t24 0 24 0 24 0 24 0 24 0 20 0V${y + 25}H58Z" fill="#fff6e2" stroke="#e7d2ac" stroke-width="2"/>`;
    const L = [["Ladyfingers", lady(222)], ["Soaked in espresso", `<rect x="62" y="234" width="178" height="12" rx="6" fill="#5b2c12" opacity=".75"/>`], ["Mascarpone", cream(200)], ["More ladyfingers", lady(174)], ["More espresso", `<rect x="62" y="186" width="178" height="12" rx="6" fill="#5b2c12" opacity=".75"/>`], ["More mascarpone", cream(150)],
      ["Dusted with cocoa", `<path d="M58 148q12-9 24 0t24 0 24 0 24 0 24 0 24 0 20 0v6H58Z" fill="#4a2512"/>` + Array.from({ length: 46 }, () => `<circle cx="${rnd(60, 240)}" cy="${rnd(134, 152)}" r="${rnd(1, 2.4)}" fill="#4a2512"/>`).join("")]];
    const $ = svg(card, `<g transform="translate(0 -24)"><circle cx="150" cy="185" r="122" fill="#f0d3ae"/><g class="ly"></g><path d="M46 138V250Q46 256 52 256H248Q254 256 254 250V138" fill="#cfe8f3" fill-opacity=".28" stroke="#8fb4c4" stroke-width="5" stroke-linecap="round"/><path d="M60 154V226" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M30 262H270" stroke="#b57a38" stroke-width="8" stroke-linecap="round"/></g>`);
    const g = $(".ly"); let n = 0;
    card.say("Click to add a layer");
    return { poke() {
      if (n >= L.length) { n = 0; g.innerHTML = ""; card.say("Eaten. Start again?"); return; }
      const e = document.createElementNS("http://www.w3.org/2000/svg", "g"); e.innerHTML = L[n][1]; g.append(e);
      if (!calm) e.animate([{ transform: "translateY(-90px)", opacity: 0 }, { transform: "translateY(4px)", opacity: 1, offset: .75 }, { transform: "none" }], { duration: 420, easing: "ease-in" });
      n++; card.say(n === L.length ? "Dusted with cocoa. Chill overnight, then click to eat." : L[n - 1][0]);
    } };
  };

  /* ---------- fish keeping: a planted tank; click to feed ---------- */
  W.aquarium = card => {
    bg(card, "#0b4a5e");
    const cv = document.createElement("canvas"), c = cv.getContext("2d"); card.art.append(cv);
    // three big fish: len is half the body length, mouth is how close food must be to get eaten
    const fish = [
      { k: "arowana", x: 200, y: 92, vx: .7, vy: 0, len: 92, mouth: 15, home: 92, ph: 0, dir: 1, sp: 1.25 },
      { k: "flowerhorn", x: 430, y: 170, vx: -.5, vy: 0, len: 46, mouth: 14, home: 178, ph: 2, dir: -1, sp: 1.1 },
      { k: "parrot", x: 250, y: 205, vx: .5, vy: 0, len: 34, mouth: 12, home: 200, ph: 4, dir: 1, sp: 1 }
    ];
    const shrimp = Array.from({ length: 7 }, (_, i) => ({ x: 60 + i * 82 + rnd(-20, 20), y: rnd(268, 282), dir: pick([1, -1]), v: 0, wait: rnd(0, 3000), s: rnd(.8, 1.1), c: pick(["#e2342c", "#f0513f", "#d8222f", "#ff8a5c"]), ph: rnd(0, 6) }));
    const path = (d, fill, stroke, w) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 1; c.stroke(p); } return p; };
    const eye = (x, y, r, iris) => { c.fillStyle = iris; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "#14110f"; c.beginPath(); c.arc(x + r * .1, y, r * .58, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + r * .3, y - r * .3, r * .2, 0, 7); c.fill(); };
    const grad = (y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
    // each one faces right, its middle at 0,0; w is how far the tail has swung (-1 to 1)
    const draw = {
      arowana(w, t) {                             // long and flat-backed, mouth tilted up, two barbels, fins set far back
        const fin = grad(-26, 34, "#f0653a", "#b3202a");
        path(`M-52-15Q-74-30 -88 ${-18 + w * 4}Q-84-8 -78-6Z`, fin); path(`M-34 17Q-58 38 -86 ${22 + w * 4}Q-84 10 -76 5Z`, fin);
        path(`M-80 0Q-96 ${-16 + w * 9} -108 ${-9 + w * 12}Q-112 ${0 + w * 12} -108 ${10 + w * 12}Q-96 ${16 + w * 9} -80 2Z`, fin);
        const body = path("M92-10Q60-20 10-19Q-40-18-84-5V6Q-40 19 8 21Q52 24 76 12Q88 4 92-10Z", grad(-20, 24, "#a5642a", "#e9b25a", "#ffe3a3", "#e98a4c"));
        c.save(); c.clip(body); c.lineWidth = 1.5;
        for (let r = 0; r < 4; r++) for (let x = -84; x < 58; x += 13) { c.strokeStyle = r ? "rgba(190,60,32,.75)" : "rgba(110,52,20,.6)"; c.beginPath(); c.arc(x + (r % 2) * 6.5, -11 + r * 9.5, 7, -1.5, 1.5); c.stroke(); c.fillStyle = "rgba(255,246,210,.28)"; c.beginPath(); c.arc(x + (r % 2) * 6.5, -12 + r * 9.5, 3.4, 0, 7); c.fill(); }
        c.restore();
        path("M60-16Q52 2 60 20Q50 8 49 0Q50-9 60-16Z", "rgba(160,70,24,.55)"); path("M91-9Q80 0 66 2", null, "#7a3a18", 1.8);
        path(`M90-11Q102-20 ${108 + 2 * Math.sin(t / 300)} -30M92-9Q106-14 ${115 + 2 * Math.sin(t / 260)} -21`, null, "#f0a24a", 1.8);
        path(`M50 12Q42 ${30 + w * 3} 22 ${34 + w * 4}Q34 22 40 14Z`, fin); path("M-6 19Q-12 29-22 30Q-18 23-16 19Z", fin); eye(73, -8, 5.2, "#ffd25e");
      },
      flowerhorn(w) {                             // the hump on the head, pearly flecks and a row of black flowers
        const fin = grad(-40, 40, "#ff8a7a", "#c81f4a");
        path(`M22-25Q-6-50-50-38Q-46-24-34-14Z`, fin); path("M8 24Q-16 46-48 34Q-44 20-34 12Z", fin);
        path(`M-36-8Q-54 ${-22 + w * 7} -66 ${-16 + w * 9}Q-60 ${w * 9} -66 ${16 + w * 9}Q-54 ${22 + w * 7} -36 8Z`, fin);
        const body = path("M46 4Q46-2 43-6Q50-32 28-36Q10-38 0-29Q-26-26-40-9V9Q-24 27 4 28Q32 28 46 4Z", grad(-36, 30, "#ff5a5f", "#ff8f70", "#ffc08a", "#ff9a8a"));
        c.save(); c.clip(body);
        for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? "rgba(140,232,255,.75)" : "rgba(255,255,255,.7)"; c.beginPath(); c.arc(-38 + (i * 29) % 72, -24 + (i * 17) % 48, 1.25, 0, 7); c.fill(); }
        [[-32, 5], [-21, 5.5], [-9, 6.5], [3, 5.5], [13, 4]].forEach(([x, r]) => { c.fillStyle = "#1a1216"; for (let a = 0; a < 5; a++) { c.beginPath(); c.arc(x + r * .55 * Math.cos(a * 1.257), -1 + r * .55 * Math.sin(a * 1.257), r * .52, 0, 7); c.fill(); } });
        c.restore();
        c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(26, -29, 10, 4, -.2, 0, 7); c.fill();
        path("M45 4Q40 10 33 9", null, "#8f1530", 2); path(`M14 6Q4 ${14 + w * 3} -2 ${8 + w * 4}Q2 2 12 1Z`, "#ffb199"); path("M16 25Q10 40 0 42Q4 32 6 27Z", fin); eye(30, -8, 5.4, "#ff3b30");
      },
      parrot(w) {                                 // blood parrot: round and orange, with the little beak that never quite closes
        const fin = grad(-34, 34, "#ff9a3d", "#f2541b");
        path("M14-24Q-8-42-36-27Q-32-16-24-10Z", fin); path("M6 23Q-12 40-34 27Q-32 16-24 9Z", fin);
        path(`M-24-7Q-40 ${-18 + w * 6} -50 ${-12 + w * 8}Q-45 ${w * 8} -50 ${12 + w * 8}Q-40 ${18 + w * 6} -24 7Z`, fin);
        path("M36-1Q32-9 26-15Q20-27 0-28Q-22-24-28-8V8Q-20 25 2 27Q26 25 32 6L36 3L31 1Z", grad(-28, 28, "#ff6a1f", "#ff8a33", "#ffb45e"));
        c.strokeStyle = "rgba(200,70,10,.35)"; c.lineWidth = 1.2; for (let r = 0; r < 4; r++) for (let x = -18; x < 14; x += 8) { c.beginPath(); c.arc(x + (r % 2) * 4, -13 + r * 9, 4, -1.3, 1.3); c.stroke(); }
        path("M36-1L31 1L36 3", null, "#a8380b", 1.8); path("M22-12Q16 2 20 14", null, "rgba(190,60,10,.5)", 1.6); path(`M8 4Q-4 ${12 + w * 3} -8 ${5 + w * 4}Q-4 0 6-1Z`, "#ffc27a"); path("M12 24Q8 36 0 37Q3 29 4 25Z", fin); eye(22, -9, 5.8, "#ffe9a8");
      },
      shrimp(s, t) {
        const k = s.v ? Math.sin(t / 60 + s.ph) : 0;
        c.lineCap = "round";
        for (let i = 0; i < 5; i++) path(`M${6 - i * 3.6} 3L${8 - i * 3.8 + k * (i % 2 ? 1.6 : -1.6)} 8`, null, s.c, 1);
        path(`M14-3Q${24} ${-9 + Math.sin(t / 300 + s.ph)} 33-7M14-2Q25-3 ${32} ${2 + Math.sin(t / 340 + s.ph) * 2}`, null, s.c, .9);
        path("M-17 4L-25 1L-24 7Z", s.c); path("M15-3Q8-8-2-7Q-14-6-18 4Q-14 6-9 4Q0 4 10 4Q15 2 15-3Z", s.c);
        path("M3-7Q1-1 3 4M-4-7Q-7-1-5 4M-10-4Q-13 0-11 4", null, "rgba(255,255,255,.55)", 1.1); path("M14-4L20-7", null, s.c, 1.4); c.fillStyle = "#14110f"; c.beginPath(); c.arc(12.5, -3.6, 1.3, 0, 7); c.fill();
      }
    };
    const plants = Array.from({ length: 26 }, () => ({ x: rnd(6, 612), h: rnd(40, 130), c: pick(["#2f9e57", "#55b948", "#1f7f5a", "#b8452f"]), ph: rnd(0, 6) }));
    const bub = Array.from({ length: 16 }, () => ({ x: 560 + rnd(-8, 8), y: rnd(0, 270), r: rnd(1.5, 4) }));
    let food = [], ate = 0, mouse = null;
    card.say("Click to feed them");
    return {
      poke(x, y) { for (let i = 0; i < 6; i++) food.push({ x: x + rnd(-18, 18), y: Math.min(y, 120) + rnd(-8, 8) }); },
      move(x, y) { mouse = { x, y }; }, leave() { mouse = null; },
      tick(t, dt) {
        const w = card.clientWidth, h = card.clientHeight, d = devicePixelRatio || 1;
        if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
        const s = Math.max(w / 618, h / 300) * d; c.setTransform(s, 0, 0, s, (w * d - 618 * s) / 2, (h * d - 300 * s) / 2);
        const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, "#1793a8"); g.addColorStop(1, "#073646"); c.fillStyle = g; c.fillRect(-50, -50, 720, 400);
        c.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 5; i++) { const x = 60 + i * 130 + 14 * Math.sin(t / 1600 + i); c.beginPath(); c.moveTo(x, -10); c.lineTo(x + 34, -10); c.lineTo(x - 20, 300); c.lineTo(x - 100, 300); c.fill(); }
        c.lineCap = "round";
        plants.forEach(p => { c.strokeStyle = p.c; c.lineWidth = 6; c.beginPath(); c.moveTo(p.x, 282); const q = 12 * Math.sin(t / 1100 + p.ph); c.quadraticCurveTo(p.x - q, 282 - p.h / 2, p.x + q, 282 - p.h); c.stroke(); });
        c.fillStyle = "#4b3a2c"; c.beginPath(); c.ellipse(200, 288, 70, 26, 0, 0, 7); c.fill(); c.fillStyle = "#6a5647"; c.beginPath(); c.ellipse(180, 282, 34, 18, 0, 0, 7); c.fill();
        c.fillStyle = "#e0c08a"; c.beginPath(); c.moveTo(-50, 280); for (let x = -50; x < 680; x += 40) c.quadraticCurveTo(x + 20, 270 + (x % 80 ? 4 : 0), x + 40, 280); c.lineTo(680, 360); c.lineTo(-50, 360); c.fill();
        bub.forEach(b => { b.y -= dt * .05; if (b.y < -5) b.y = 272; c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1.2; c.beginPath(); c.arc(b.x + 5 * Math.sin(b.y / 16), b.y, b.r, 0, 7); c.stroke(); });
        food.forEach(f => { f.y = Math.min(276, f.y + dt * .02); c.fillStyle = "#ffb65c"; c.beginPath(); c.arc(f.x, f.y, 2.4, 0, 7); c.fill(); });
        fish.forEach(f => {
          let ax = Math.sin(t / 1400 + f.ph) * .0012, ay = Math.sin(t / 900 + f.ph * 2) * .0006;
          const mx = f.x + f.dir * f.len * .9, my = f.y - (f.k === "arowana" ? 9 : 2);      // the mouth does the eating
          let best = null, bd = 1e9; food.forEach(p => { if (p.y > 262) return; const q = Math.hypot(p.x - mx, p.y - my); if (q < bd) { bd = q; best = p; } });
          if (best) { ax += clamp((best.x - f.x) / 60, -1, 1) * .0026; ay += clamp((best.y - my) / 40, -1, 1) * .0024; if (bd < f.mouth) { food.splice(food.indexOf(best), 1); ate++; card.say(`${ate} pellet${ate > 1 ? "s" : ""} eaten`); } }
          else { ay += (f.home - f.y) * .00002; if (mouse && Math.hypot(mouse.x - f.x, mouse.y - f.y) < 170) ax += Math.sign(mouse.x - f.x) * .0004; }
          fish.forEach(o => { if (o === f) return; const q = Math.hypot(o.x - f.x, (o.y - f.y) * 2) || 1; if (q < 120) { ay += (f.y - o.y || 1) / q * .0013; ax += (f.x - o.x) / q * .0006; } });
          if (f.x < f.len + 14) ax += .003; if (f.x > 604 - f.len) ax -= .003; if (f.y < 74) ay += .003; if (f.y > 236) ay -= .004;
          f.vx = clamp((f.vx + ax * dt) * .985, -1.7, 1.7) ; f.vy = clamp((f.vy + ay * dt) * .96, -.8, .8);
          if (Math.abs(f.vx) < .22) f.vx += f.dir * .012;
          if (f.vx * f.dir < -.16) f.dir = -f.dir;                    // turn round
          f.face = (f.face === undefined ? f.dir : f.face) + (f.dir - (f.face === undefined ? f.dir : f.face)) * .12;
          const q = dt / 16 * (calm ? .2 : f.sp); f.x = clamp(f.x + f.vx * q, f.len * .6, 618 - f.len * .6); f.y += f.vy * q;
          c.save(); c.translate(f.x, f.y); c.scale(Math.abs(f.face) < .12 ? .12 * f.dir : f.face, 1); c.rotate(clamp(f.vy * .16, -.2, .2)); draw[f.k](Math.sin(t / (f.k === "arowana" ? 260 : 190) + f.ph), t); c.restore();
        });
        shrimp.forEach(s => {                                           // they potter about, and clean up whatever sinks
          const p = food.filter(o => o.y > 262).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
          if (p && Math.abs(p.x - s.x) < 150) { s.dir = p.x < s.x ? -1 : 1; s.v = .045; if (Math.abs(p.x - s.x) < 8) { food.splice(food.indexOf(p), 1); card.say("The shrimp got one"); } }
          else { s.wait -= dt; if (s.wait < 0) { s.v = s.v ? 0 : rnd(.012, .026); if (s.v) s.dir = pick([1, -1]); s.wait = rnd(900, 3200); } }
          s.x += s.dir * s.v * dt * (calm ? .2 : 1); if (s.x < 20) s.dir = 1; if (s.x > 598) s.dir = -1;
          c.save(); c.translate(s.x, s.y - (s.v ? Math.abs(Math.sin(t / 90 + s.ph)) : 0)); c.scale(s.dir * s.s, s.s); draw.shrimp(s, t); c.restore();
        });
        c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.beginPath(); for (let x = -50; x < 680; x += 12) c.lineTo(x, 46 + 2 * Math.sin(x / 30 + t / 500)); c.stroke();
      }
    };
  };

  /* ---------- sailing: move the wind around the boat ---------- */
  W.sail = card => {
    bg(card, "#bfe3f2", "#10304a");
    const $ = svg(card, `
      <circle cx="232" cy="92" r="22" fill="#fff3c4"/><path class="v1" fill="#4fa8cf"/>
      <g class="bt"><path d="M150 226V66" stroke="#7a4b20" stroke-width="6" stroke-linecap="round"/><path class="ms" fill="#fff" stroke="#10304a" stroke-width="2.5" stroke-linejoin="round"/><path class="jb" fill="#18453b" stroke="#10304a" stroke-width="2.5" stroke-linejoin="round"/><path class="pn" d="M150 66l20 6-20 7Z" fill="#e2483d"/>
      <path d="M76 222H226Q214 250 186 250H112Q84 250 76 222Z" fill="#e2483d" stroke="#10304a" stroke-width="3"/><path d="M82 231H219" stroke="#fff" stroke-width="4"/></g>
      <path class="v2" fill="#1f7fb0"/>
      <g transform="translate(52 96)"><circle r="27" fill="#fff" fill-opacity=".75" stroke="#10304a" stroke-width="2"/><g class="ar"><path d="M0 18V-18M0-18l-7 9M0-18l7 9" stroke="#e2483d" stroke-width="4" stroke-linecap="round" fill="none"/></g></g>`);
    const bt = $(".bt"), ms = $(".ms"), jb = $(".jb"), v1 = $(".v1"), v2 = $(".v2"), ar = $(".ar"), pn = $(".pn");
    let a = 95, aim = 95;
    const wave = (y, amp, sp, t) => { let d = `M-10 310V${y}`; for (let x = -10; x <= 320; x += 10) d += `L${x} ${y + amp * Math.sin(x / 26 + t / sp)}`; return d + "V310Z"; };
    return {
      move(x) { aim = clamp(x / 300, 0, 1) * 180; }, poke(x) { aim = clamp(x / 300, 0, 1) * 180; },
      tick(t) {
        a += (aim - a) * .07;
        const p = a < 38 ? ["In irons", .4, 0] : a < 65 ? ["Close-hauled", 5.2, 17] : a < 105 ? ["Beam reach", 7.1, 12] : a < 155 ? ["Broad reach", 6.6, 7] : ["Running", 5.4, 2];
        const full = a < 38 ? 4 * Math.sin(t / 60) : 1, out = 18 + a * .28;
        ms.setAttribute("d", `M154 76Q${154 + out * 1.3 * (a < 38 ? .5 : 1) + (a < 38 ? full : 0)} 140 ${154 + out + 18} 206H154Z`);
        jb.setAttribute("d", `M146 84Q${140 - out * .5 + (a < 38 ? full : 0)} 150 ${92 - out * .1} 206H146Z`);
        bt.setAttribute("transform", `translate(0 ${4 * Math.sin(t / 600)}) rotate(${p[2] * .75 + 2 * Math.sin(t / 700)} 150 240)`);
        pn.setAttribute("transform", `rotate(${4 * Math.sin(t / 150)} 150 72)`);
        ar.setAttribute("transform", `rotate(${180 - a})`);
        const k = calm ? 0 : t; v1.setAttribute("d", wave(212, 4, 420, -k)); v2.setAttribute("d", wave(242, 6, 300, -k));
        card.say(`${p[0]} · ${p[1].toFixed(1)} kn`);
      }
    };
  };

  /* ---------- fishing: wait for the bite ---------- */
  W.fish = card => {
    bg(card, "#f6b667", "#4a2408");
    const $ = svg(card, `
      <rect width="300" height="300" fill="#f9c784"/><circle cx="206" cy="112" r="38" fill="#ffe9b0"/><path d="M-10 122Q60 84 130 118T310 104V150H-10Z" fill="#7a5a6b"/>
      <rect y="140" width="300" height="160" fill="#20647a"/><rect y="140" width="300" height="5" fill="#f9d9a0" opacity=".6"/>
      <path d="M0 168H92" stroke="#5a3518" stroke-width="13"/><path d="M20 168V300M74 168V300" stroke="#43270f" stroke-width="9"/>
      <g><path d="M36 160V136M50 160V136" stroke="#4b3b31" stroke-width="10" stroke-linecap="round"/><rect x="28" y="98" width="30" height="44" rx="10" fill="#1d5a3c"/><circle cx="43" cy="84" r="14" fill="#a3683f"/><path d="M26 80Q30 62 46 66Q58 68 58 80H68" fill="#c8b88a" stroke="#4a2408" stroke-width="2"/><path d="M50 108L76 112" stroke="#1d5a3c" stroke-width="10" stroke-linecap="round"/></g>
      <path class="rd" fill="none" stroke="#3a1d08" stroke-width="3.5" stroke-linecap="round"/><path class="ln" fill="none" stroke="#fff" stroke-width="1.2"/>
      <g class="sh" fill="#0d3b4a"></g><g class="bb"><circle r="8" fill="#fff" stroke="#4a2408" stroke-width="1.5"/><path d="M-8 0A8 8 0 0 1 8 0Z" fill="#e2483d" stroke="#4a2408" stroke-width="1.5"/></g><g class="ct" opacity="0"></g><text class="bang" x="198" y="122" font-size="34" font-weight="700" fill="#e2483d" opacity="0">!</text>`);
    const bb = $(".bb"), ln = $(".ln"), rd = $(".rd"), sh = $(".sh"), ct = $(".ct"), bang = $(".bang");
    const F = [["Bluegill", 5, 10, "#5b84b1"], ["Largemouth bass", 10, 22, "#6f8f3d"], ["Walleye", 12, 27, "#b99a3c"], ["Yellow perch", 6, 12, "#e0b02f"], ["Old boot", 11, 11, "#6b4a2b"]];
    let st = "idle", at = 0, best = 0;
    sh.innerHTML = [0, 1, 2].map(i => `<path data-i="${i}" d="M-16 0Q0-9 16 0Q0 9-16 0L-26-7V7Z"/>`).join("");
    const shadows = [...sh.children];
    card.say("Click to cast");
    return {
      poke() {
        const now = performance.now();
        if (st === "idle" || st === "caught") { st = "wait"; at = now + rnd(1600, 4200); ct.setAttribute("opacity", 0); card.say("Patience..."); }
        else if (st === "bite") {
          const f = pick(F), len = Math.round(rnd(f[1], f[2])); st = "caught";
          if (f[0] !== "Old boot") best = Math.max(best, len);
          ct.innerHTML = f[0] === "Old boot" ? `<path d="M-14-24H8V4H26Q34 8 32 18H-14Z" fill="${f[3]}" stroke="#4a2408" stroke-width="3"/>` : `<g transform="rotate(-70)"><path d="M-30 0Q0-20 34 0Q0 20-30 0L-50-14V14Z" fill="${f[3]}" stroke="#4a2408" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="-3" r="3" fill="#111"/><path d="M8-9q5 9 0 18" stroke="#4a2408" stroke-width="2" fill="none"/></g>`;
          ct.setAttribute("opacity", 1); card.say(f[0] === "Old boot" ? "An old boot. Cast again." : `${f[0]}, ${len} in. Best today: ${best} in.`);
        } else if (st === "wait") { st = "idle"; card.say("Too soon. It swam off."); }
      },
      tick(t) {
        if (st === "wait" && t > at) { st = "bite"; at = t + 1300; card.say("Bite! Click now!"); }
        if (st === "bite" && t > at) { st = "idle"; card.say("Got away. Cast again."); }
        const out = st === "wait" || st === "bite", bx = out ? 200 : st === "caught" ? 168 : 152, by = out ? 144 + (st === "bite" ? 10 + 5 * Math.sin(t / 45) : 2.5 * Math.sin(t / 420)) : st === "caught" ? 96 : 120 + 3 * Math.sin(t / 500);
        const tip = st === "bite" || st === "caught" ? [140, 84] : [146, 60];
        bb.setAttribute("transform", `translate(${bx} ${by})`); rd.setAttribute("d", `M72 114Q116 88 ${tip[0]} ${tip[1]}`); ln.setAttribute("d", `M${tip[0]} ${tip[1]}Q${(tip[0] + bx) / 2} ${(tip[1] + by) / 2 + (out && st !== "bite" ? 12 : 0)} ${bx} ${by - 8}`);
        ct.setAttribute("transform", `translate(${bx} ${by + 44}) rotate(${8 * Math.sin(t / 160)})`); bang.setAttribute("opacity", st === "bite" ? 1 : 0);
        shadows.forEach((s, i) => { const x = (t / (34 + i * 12) + i * 130) % 380 - 40; s.setAttribute("transform", st === "bite" && !i ? "translate(196 172) rotate(-60)" : `translate(${i % 2 ? 300 - x : x} ${196 + i * 28}) scale(${i % 2 ? -1 : 1} 1)`); });
      }
    };
  };

  /* ---------- cooking: the masala dabba ---------- */
  W.masala = card => {
    bg(card, "#5c1030", "#ffe3b0");
    const S = [["Haldi", "turmeric", "#f2a81d"], ["Jeera", "cumin", "#8a5a2b"], ["Lal mirch", "red chilli", "#d12a1c"], ["Dhania", "coriander", "#a9a04a"], ["Rai", "mustard seed", "#33211a"], ["Garam masala", "warm spices", "#6b3a1c"], ["Elaichi", "cardamom", "#7fae57"]];
    const pos = i => i ? [150 + 62 * Math.cos((i - 1) * Math.PI / 3), 162 + 62 * Math.sin((i - 1) * Math.PI / 3)] : [150, 162];
    const $ = svg(card, `<defs><radialGradient id="stl"><stop offset=".6" stop-color="#e8ebef"/><stop offset="1" stop-color="#9aa1ab"/></radialGradient></defs>
      <g fill="none" stroke="#ffb84d" stroke-opacity=".22" stroke-width="2">${[118, 126, 134].map(r => `<circle cx="150" cy="162" r="${r}" stroke-dasharray="3 9"/>`).join("")}</g>
      <circle cx="150" cy="162" r="106" fill="url(#stl)" stroke="#6d737d" stroke-width="3"/><circle cx="150" cy="162" r="97" fill="#c6cbd2"/>
      ${S.map((s, i) => { const [x, y] = pos(i); return `<g data-i="${i}"><circle cx="${x}" cy="${y}" r="29" fill="#f3f5f8" stroke="#7d848f" stroke-width="2.5"/><circle class="pile" cx="${x}" cy="${y}" r="24" fill="${s[2]}"/>${Array.from({ length: 26 }, () => { const a = rnd(0, 6.28), r = 22 * Math.sqrt(Math.random()); return `<ellipse cx="${x + r * Math.cos(a)}" cy="${y + r * Math.sin(a)}" rx="${i === 1 || i === 6 ? 3.6 : 1.8}" ry="${i === 6 ? 2.3 : 1.5}" transform="rotate(${rnd(0, 180)} ${x + r * Math.cos(a)} ${y + r * Math.sin(a)})" fill="${pick(["#ffffff55", "#00000040", "#00000026"])}"/>`; }).join("")}<circle class="rg" cx="${x}" cy="${y}" r="30" fill="none" stroke="#ffcf6b" stroke-width="4" opacity="0"/></g>`; }).join("")}<g class="dust"></g>`);
    const dust = $(".dust"), used = new Set();
    card.say("Click a spice");
    let next = 0;
    return {
      poke(x, y, key) {
        let i = key ? next++ % 7 : S.findIndex((_, k) => Math.hypot(pos(k)[0] - x, pos(k)[1] - y) < 31); if (i < 0) return;
        const [px, py] = pos(i); used.add(i);
        card.art.querySelector(`[data-i="${i}"] .rg`).setAttribute("opacity", 1);
        if (!calm) for (let k = 0; k < 16; k++) { const d = document.createElementNS("http://www.w3.org/2000/svg", "circle"); set(d, { cx: px, cy: py, r: rnd(1.5, 3.5), fill: S[i][2] }); dust.append(d); d.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${rnd(-60, 60)}px,${rnd(-90, -10)}px)`, opacity: 0 }], { duration: rnd(500, 1000), easing: "ease-out" }).onfinish = () => d.remove(); }
        if (used.size === 7) { card.say("All seven in. The tadka is ready."); setTimeout(() => { used.clear(); card.art.querySelectorAll(".rg").forEach(r => r.setAttribute("opacity", 0)); }, 1800); }
        else card.say(`${S[i][0]} (${S[i][1]})`);
      }
    };
  };

  /* ---------- engineering: print a brain, layer by layer ---------- */
  W.printer = card => {
    bg(card, "#1c1c20", "#f3f3f5");
    const brain = "M96 218Q70 214 76 190Q60 176 76 158Q72 134 98 130Q106 110 132 116Q150 102 170 116Q196 112 204 132Q228 138 224 160Q240 178 222 194Q224 216 198 218Z";
    const $ = svg(card, `<rect x="36" y="54" width="228" height="196" rx="8" fill="none" stroke="#f26a21" stroke-width="9"/><path d="M50 236H250" stroke="#3c3c44" stroke-width="12"/><path d="M60 228H240" stroke="#6a6a74" stroke-width="5"/>
      <clipPath id="pr"><rect class="cl" x="40" y="218" width="220" height="10"/></clipPath><path d="${brain}" fill="none" stroke="#4a4a54" stroke-width="2" stroke-dasharray="4 5"/>
      <g clip-path="url(#pr)"><path class="bd" d="${brain}" fill="#f26a21"/><g clip-path="url(#brs)"></g>${Array.from({ length: 24 }, (_, i) => `<path d="M60 ${108 + i * 5}H240" stroke="#000" stroke-opacity=".16" stroke-width="1.4"/>`).join("")}<path d="M150 112V216M98 152q18-14 28 2t26-2M166 148q12-16 28-2t18 8M92 186q16-12 30 0t22 0M162 190q16-14 30 0t22-4M120 130q8 8 2 18M184 128q-8 10 0 18" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/></g>
      <g class="gy"><path d="M42 0H258" stroke="#9a9aa4" stroke-width="5"/><g class="hd"><rect x="-17" y="-18" width="34" height="26" rx="4" fill="#f26a21"/><path d="M-6 8H6L0 17Z" fill="#d9d9df"/><path d="M0-18Q10-40 40-44" fill="none" stroke="#f26a21" stroke-width="2.5"/></g></g>
      <rect x="54" y="258" width="192" height="5" rx="2.5" fill="#34343a"/><rect class="pg" x="54" y="258" width="0" height="5" rx="2.5" fill="#f26a21"/>`);
    const cl = $(".cl"), gy = $(".gy"), hd = $(".hd"), pg = $(".pg"), bd = $(".bd"), C = ["#f26a21", "#ff8fb3", "#7bd0e8", "#b5e048"]; let p = .25, on = true, ci = 0;
    return {
      poke() { if (p >= 1) { p = 0; on = true; bd.setAttribute("fill", C[++ci % 4]); } else on = !on; },
      tick(t, dt) {
        if (on && p < 1) p = Math.min(1, p + dt / 26000);
        const y = 218 - p * 108; set(cl, { y, height: 226 - y }); gy.setAttribute("transform", `translate(0 ${p >= 1 ? 88 : y - 17})`);
        hd.setAttribute("transform", `translate(${on && p < 1 ? 150 + 74 * Math.sin(t / 190) : p >= 1 ? 70 : 150} 0)`); pg.setAttribute("width", 192 * p);
        card.say(p >= 1 ? "Done. Click to print another brain" : on ? `My brain · layer ${Math.floor(p * 240)} of 240` : "Paused");
      }
    };
  };

  /* ---------- history: two countries, one year at a time ---------- */
  W.history = card => {
    bg(card, "#111");
    const E = [[1757, "The French and Indian War is being fought", "Battle of Plassey: the East India Company takes Bengal"], [1776, "Declaration of Independence", "First Anglo-Maratha War under way"], [1857, "Dred Scott decision", "The great rebellion begins at Meerut"], [1919, "Congress passes the 19th Amendment", "Jallianwala Bagh massacre in Amritsar"], [1930, "The Great Depression deepens", "Gandhi walks to Dandi: the Salt March"], [1947, "The Truman Doctrine", "Independence and Partition"], [1950, "US troops enter the Korean War", "The Constitution takes effect on 26 January"], [1964, "Civil Rights Act", "Nehru dies after 17 years as prime minister"], [1969, "Apollo 11 lands on the Moon", "ISRO is founded"]];
    card.art.innerHTML = `<div class="hb-era"><div class="us"><i>UNITED STATES</i><span></span></div><div class="in"><i>INDIA</i><span></span></div></div><div class="hb-year">${"<u></u>".repeat(4)}</div>`;
    const u = [...card.art.querySelectorAll("u")], [a, b] = card.art.querySelectorAll("span"); let i = 5;
    const show = () => { String(E[i][0]).split("").forEach((c, k) => { if (u[k].textContent !== c) { u[k].textContent = c; u[k].classList.remove("flip"); void u[k].offsetWidth; u[k].classList.add("flip"); } }); a.textContent = E[i][1]; b.textContent = E[i][2]; };
    show(); card.say("Click for another year");
    return { poke(x) { i = (i + (x < 309 && x >= 0 ? E.length - 1 : 1)) % E.length; show(); card.say(""); } };
  };

  /* ---------- Spartan Stadium: start the wave ---------- */
  W.stadium = card => {
    bg(card, "#0d2a22");
    let seats = ""; const P = [];
    for (let r = 0; r < 8; r++) for (let k = 0; k < 58; k++) { const x = 8 + k * 10.6 + (r % 2) * 5, y = 118 + r * 13 - Math.pow((x - 309) / 309, 2) * (30 - r * 2.5); P.push([x, y]); seats += `<g><rect x="${(x - 3.6).toFixed(1)}" y="${y.toFixed(1)}" width="7.2" height="11" rx="2.5" fill="${pick(["#18453b", "#fff", "#1f6b50", "#fff", "#0f8a5f"])}"/><circle cx="${x.toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="3.3" fill="${pick(["#f3c7a0", "#c98a5a", "#a3683f", "#7a4a2c", "#e0a878"])}"/></g>`; }
    const $ = svg(card, `<defs><linearGradient id="nt" x2="0" y2="1"><stop stop-color="#071a1c"/><stop offset="1" stop-color="#1d5a48"/></linearGradient></defs><rect width="618" height="300" fill="url(#nt)"/>
      ${[70, 548].map(x => `<path d="M${x} 120V56" stroke="#55665f" stroke-width="6"/><rect x="${x - 36}" y="40" width="72" height="22" rx="4" fill="#223a33"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${x - 26 + i * 13}" cy="51" r="5" fill="#fffbe0"/>`).join("")}<path d="M${x - 36} 62L${x - 120} 300H${x + 120}L${x + 36} 62Z" fill="#fffbe0" opacity=".06"/>`).join("")}
      <path d="M0 84Q309 116 618 84V250H0Z" fill="#8d9a98"/><g class="st">${seats}</g>
      <path d="M0 232H618V300H0Z" fill="#2f9a48"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${309 + (i - 5) * 52} 232L${309 + (i - 5) * 78} 300" stroke="#fff" stroke-width="2" opacity=".8"/>`).join("")}<text x="309" y="280" font-size="46" font-weight="700" fill="#fff" text-anchor="middle" transform="translate(0 84) scale(1 .7)">S</text>
      <rect x="216" y="34" width="186" height="56" rx="6" fill="#06110e" stroke="#18453b" stroke-width="5"/><text class="sb" x="309" y="70" font-size="23" font-weight="700" fill="#ffd23f" text-anchor="middle">GO GREEN</text>`, 618);
    const g = [...$(".st").children], sb = $(".sb"); let w = -400, green = true;
    card.say("Click to start the wave");
    return {
      poke(x) { w = -60; green = !green; sb.textContent = green ? "GO GREEN" : "GO WHITE"; sb.setAttribute("fill", green ? "#ffd23f" : "#fff"); card.say(green ? "Go Green!" : "Go White!"); },
      tick(t, dt) {
        if (w > 700) return; w += dt * .42;
        if (w < -100) { w = 701; return; }
        g.forEach((e, i) => { const q = Math.abs(P[i][0] - w), up = q < 70 ? Math.cos(q / 70 * Math.PI / 2) * 9 : 0; if (up || e.up) { e.up = up; e.setAttribute("transform", `translate(0 ${-up})`); } });
      }
    };
  };

  /* ---------- Bruno: watches your pointer, and roars ---------- */
  W.bruno = card => {
    bg(card, "#4e3629");
    const $ = svg(card, `<circle cx="150" cy="176" r="122" fill="#c00404"/><circle cx="150" cy="176" r="112" fill="none" stroke="#fff" stroke-width="3"/><g transform="translate(142 262) scale(.66)"><g class="br"><ellipse cx="0" cy="6" rx="112" ry="26" fill="#000" opacity=".2"/><path d="M-66-96Q-78-30-66-6H-10Q-6-40 0-48Q6-40 10-6H66Q78-30 66-96Z" fill="#7b4a28" stroke="#1b2030" stroke-width="3"/><ellipse cx="-42.0" cy="-2.0" rx="38.0" ry="17.0" fill="#94602f" stroke="#1b2030" stroke-width="3"/><ellipse cx="42.0" cy="-2.0" rx="38.0" ry="17.0" fill="#94602f" stroke="#1b2030" stroke-width="3"/><path d="M-56-8v10" stroke="#1b2030" stroke-width="2.4"/><path d="M-44-8v10" stroke="#1b2030" stroke-width="2.4"/><path d="M-32-8v10" stroke="#1b2030" stroke-width="2.4"/><path d="M30-8v10" stroke="#1b2030" stroke-width="2.4"/><path d="M42-8v10" stroke="#1b2030" stroke-width="2.4"/><path d="M54-8v10" stroke="#1b2030" stroke-width="2.4"/><path d="M-66.0,-158.0 -100.0,-118.0 -86.0,-76.0" fill="none" stroke="#1b2030" stroke-width="40.4"/><path d="M-66.0,-158.0 -100.0,-118.0 -86.0,-76.0" fill="none" stroke="#7b4a28" stroke-width="38"/><path d="M-66.0,-158.0 -94.0,-126.0" fill="none" stroke="#1b2030" stroke-width="42.4"/><path d="M-66.0,-158.0 -94.0,-126.0" fill="none" stroke="#fff" stroke-width="40"/><path d="M-92.0,-128.0 -99.0,-116.0" fill="none" stroke="#1b2030" stroke-width="43.4"/><path d="M-92.0,-128.0 -99.0,-116.0" fill="none" stroke="#c00404" stroke-width="41"/><circle cx="-84.0" cy="-66.0" r="24.0" fill="#7b4a28" stroke="#1b2030" stroke-width="3"/><path d="M-72-168Q0-196 72-168Q92-110 80-68Q0-48-80-68Q-92-110-72-168Z" fill="#fff" stroke="#1b2030" stroke-width="3"/><path d="M-80-68Q0-48 80-68L82-84Q0-62-82-84Z" fill="#c00404" stroke="#1b2030" stroke-width="2.4"/><path d="M-88-126Q0-104 88-126L88-98Q0-76-88-98Z" fill="#4e3629" stroke="#1b2030" stroke-width="2"/><text x="0.0" y="-90.0" font-size="25" font-weight="800" fill="#fff" text-anchor="middle">BROWN</text><g class="wavearm"><g transform="translate(64 -160)"><path d="M0.0,0.0 44.0,-34.0 58.0,-84.0" fill="none" stroke="#1b2030" stroke-width="40.4"/><path d="M0.0,0.0 44.0,-34.0 58.0,-84.0" fill="none" stroke="#7b4a28" stroke-width="38"/><path d="M0.0,0.0 34.0,-26.0" fill="none" stroke="#1b2030" stroke-width="42.4"/><path d="M0.0,0.0 34.0,-26.0" fill="none" stroke="#fff" stroke-width="40"/><path d="M26.0,-20.0 36.0,-27.0" fill="none" stroke="#1b2030" stroke-width="43.4"/><path d="M26.0,-20.0 36.0,-27.0" fill="none" stroke="#c00404" stroke-width="41"/><circle cx="60.0" cy="-94.0" r="26.0" fill="#7b4a28" stroke="#1b2030" stroke-width="3"/><ellipse cx="62.0" cy="-90.0" rx="12.0" ry="10.0" fill="#d9a86c" stroke="#1b2030" stroke-width="2"/><circle cx="46.0" cy="-104.5" r="5.0" fill="#d9a86c" stroke="#1b2030" stroke-width="1.6"/><circle cx="60.0" cy="-108.0" r="5.0" fill="#d9a86c" stroke="#1b2030" stroke-width="1.6"/><circle cx="74.0" cy="-104.5" r="5.0" fill="#d9a86c" stroke="#1b2030" stroke-width="1.6"/></g></g><circle cx="-58.0" cy="-282.0" r="24.0" fill="#7b4a28" stroke="#1b2030" stroke-width="3"/><circle cx="58.0" cy="-282.0" r="24.0" fill="#7b4a28" stroke="#1b2030" stroke-width="3"/><circle cx="-58.0" cy="-281.0" r="12.0" fill="#d9a86c" stroke="#1b2030" stroke-width="2"/><circle cx="58.0" cy="-281.0" r="12.0" fill="#d9a86c" stroke="#1b2030" stroke-width="2"/><path d="M0-306Q82-306 82-234Q82-166 0-166Q-82-166-82-234Q-82-306 0-306Z" fill="#7b4a28" stroke="#1b2030" stroke-width="3"/><path d="M-58-284Q-30-302 8-300" stroke="#a9713e" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="0.0" cy="-206.0" rx="46.0" ry="35.0" fill="#d9a86c" stroke="#1b2030" stroke-width="2.6"/><path d="M-17-232Q0-240 17-232Q14-214 0-212Q-14-214-17-232Z" fill="#1c130d"/><path d="M-9-231q6-3 12-1" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M0-212V-202M-26-203Q-13-188 0-201Q13-188 26-203" stroke="#1b2030" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-13-194Q0-174 13-194Q0-188-13-194Z" fill="#e0526a" stroke="#1b2030" stroke-width="2"/><g class="blink"><ellipse cx="-32" cy="-246" rx="13" ry="15" fill="#fff" stroke="#1b2030" stroke-width="2.4"/><circle cx="-30" cy="-244" r="8" fill="#1c130d"/><circle cx="-27" cy="-248" r="3" fill="#fff"/></g><g class="blink"><ellipse cx="32" cy="-246" rx="13" ry="15" fill="#fff" stroke="#1b2030" stroke-width="2.4"/><circle cx="34" cy="-244" r="8" fill="#1c130d"/><circle cx="37" cy="-248" r="3" fill="#fff"/></g><path d="M-48-270q14-9 28-2M20-272q14-7 28 2" stroke="#3d2314" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-60-176Q0-148 60-176L64-160Q0-130-64-160Z" fill="#c00404" stroke="#1b2030" stroke-width="2.6"/><path d="M-44-152l-12 48 26-6 4-40Z" fill="#c00404" stroke="#1b2030" stroke-width="2.6"/><path d="M-50-124l24-3" stroke="#fff" stroke-width="5"/></g></g><g class="ro" opacity="0"><path d="M18 70H108Q116 70 116 78V104Q116 112 108 112H98L106 128L80 112H18Q10 112 10 104V78Q10 70 18 70Z" fill="#fff" stroke="#14161f" stroke-width="3"/><text x="63" y="98" font-size="20" font-weight="700" fill="#c00404" text-anchor="middle">ROAR!</text></g>`);
    const eyes = [...card.art.querySelectorAll(".blink")].map(b => [...b.querySelectorAll("circle")]), arm = $(".wavearm"), br = $(".br"), ro = $(".ro"); let m = [150, 150], roar = 0;
    card.say("Click him. Gently.");
    return {
      move(x, y) { m = [x, y]; }, leave() { m = [150, 150]; },
      poke() { roar = 1300; card.say("Ever True"); },
      tick(t, dt) {
        roar = Math.max(0, roar - dt);
        const dx = clamp((m[0] - 142) / 30, -5, 5), dy = clamp((m[1] - 100) / 30, -5, 5); eyes.flat().forEach(c => c.setAttribute("transform", `translate(${dx - 2} ${dy - 1})`));
        arm.setAttribute("transform", `rotate(${calm ? 0 : (roar ? 12 : 8) * Math.sin(t / (roar ? 70 : 260))} 64 -160)`);
        br.setAttribute("transform", roar && !calm ? `translate(${2 * Math.sin(t / 20)} 0) scale(1.03)` : ""); ro.setAttribute("opacity", roar ? 1 : 0);
      }
    };
  };

  /* ---------- thrifting: flick through the rack ---------- */
  W.thrift = card => {
    bg(card, "#c8102e");
    const T = [["Corduroy jacket", 8, "j", "#9a5b2c", "cord"], ["Rugby shirt", 5, "s", "#1f4f8f", "stripe"], ["Plaid quarter-zip", 6, "q", "#1d5a3c", "plaid"], ["Band tee", 3, "t", "#2a2a2e", "star"], ["Denim jacket", 9, "j", "#4f78a8", "denim"], ["Grandpa sweater", 4, "s", "#b8452f", "argyle"], ["Leather jacket", 14, "j", "#8a4b22", ""], ["Aloha shirt", 4, "t", "#1b9a8f", "dots"]];
    const shape = { t: "M104 118L128 106Q150 122 172 106L196 118L222 150L202 168L192 158V242H108V158L98 168L78 150Z", s: "M106 116L130 106Q150 118 170 106L194 116L218 224L198 230L188 170V244H112V170L102 230L82 224Z", q: "", j: "" };
    shape.q = shape.j = shape.s;
    const pat = { cord: Array.from({ length: 22 }, (_, i) => `<path d="M${80 + i * 7} 100V250" stroke="#0003" stroke-width="2"/>`), stripe: Array.from({ length: 4 }, (_, i) => `<path d="M70 ${136 + i * 30}H230" stroke="#f3e7cf" stroke-width="13"/>`), plaid: Array.from({ length: 8 }, (_, i) => `<path d="M${84 + i * 20} 100V250M70 ${112 + i * 20}H230" stroke="#0b2c22" stroke-width="5" opacity=".7"/><path d="M${94 + i * 20} 100V250M70 ${122 + i * 20}H230" stroke="#7fae8f" stroke-width="1.5"/>`), star: [`<path d="M150 152l8 18 20 2-15 13 4 20-17-10-17 10 4-20-15-13 20-2Z" fill="#ffd23f"/>`], denim: [`<path d="M112 150H142V176H112ZM158 150H188V176H158Z" fill="none" stroke="#f2c46a" stroke-width="2" stroke-dasharray="4 3"/>`], argyle: Array.from({ length: 12 }, (_, i) => `<path d="M${100 + i % 4 * 33} ${132 + Math.floor(i / 4) * 40}l14 20-14 20-14-20Z" fill="${i % 2 ? "#f3e7cf" : "#3a1d16"}" opacity=".8"/>`), dots: Array.from({ length: 22 }, (_, i) => `<circle cx="${84 + i * 37 % 136}" cy="${116 + i * 53 % 130}" r="8" fill="${["#ffd23f", "#ff7bac", "#fff"][i % 3]}"/>`), "": [] };
    const draw = k => `<path d="M150 72Q150 60 160 62Q168 68 156 78L150 84V92L108 112M150 92L192 112" fill="none" stroke="#e9e9ee" stroke-width="5" stroke-linecap="round"/><clipPath id="gm"><path d="${shape[k[2]]}"/></clipPath><path d="${shape[k[2]]}" fill="${k[3]}"/><g clip-path="url(#gm)">${pat[k[4]].join("")}</g><path d="${shape[k[2]]}" fill="none" stroke="#14161f" stroke-width="4" stroke-linejoin="round"/>${k[2] === "j" ? `<path d="M150 116V243M134 108L150 136L166 108" fill="none" stroke="#14161f" stroke-width="3.5"/>` : k[2] === "q" ? `<path d="M130 106Q150 118 170 106L166 96H134Z" fill="${k[3]}" stroke="#14161f" stroke-width="3.5"/><path d="M150 112V152" stroke="#e9e9ee" stroke-width="3"/>` : ""}<g transform="translate(206 176) rotate(10)"><path d="M0-22V0" stroke="#fff" stroke-width="1.5"/><path d="M-19 8L0-4L19 8V40H-19Z" fill="#fff8e6" stroke="#14161f" stroke-width="2.5"/><circle cy="5" r="3" fill="#c8102e"/><text y="32" font-size="19" font-weight="700" text-anchor="middle" fill="#c8102e">$${k[1]}</text></g>`;
    const $ = svg(card, `<path d="M0 60H300" stroke="#7d0a1c" stroke-width="10"/><path d="M0 58H300" stroke="#f0f0f3" stroke-width="5"/>${[14, 34, 54, 246, 266, 286].map((x, i) => `<path d="M${x} 62l-9 14v120h18V76Z" fill="${["#7bd0e8", "#ffd23f", "#f3e7cf", "#1d5a3c", "#f06aa7", "#33415c"][i]}" stroke="#14161f" stroke-width="2.5" stroke-linejoin="round" opacity=".9"/>`).join("")}<g class="gar"></g>`);
    const g = $(".gar"); let i = 0, sw = 0, got = 0; g.innerHTML = draw(T[0]); card.say("Click through the rack");
    return {
      poke() { i = (i + 1) % T.length; g.innerHTML = draw(T[i]); sw = 1; got++; card.say(`${T[i][0]}, $${T[i][1]}`); },
      tick(t, dt) { sw *= Math.pow(.998, dt); g.setAttribute("transform", calm ? "" : `rotate(${(2 + 13 * sw) * Math.sin(t / 240)} 150 62)`); }
    };
  };

  /* ---------- fashion: shuffle an outfit ---------- */
  W.fashion = card => {
    bg(card, "#101012", "#f5f1ea");
    const top = [["leather jacket", "#8a4b22", 1], ["green plaid", "#1d5a3c", 2], ["white linen", "#f3efe6", 0], ["navy blazer", "#25335c", 1], ["black turtleneck", "#2c2c32", 3], ["nehru jacket", "#b8452f", 4]], bot = [["brown trousers", "#5b4636"], ["raw denim", "#33507d"], ["cream chinos", "#d9c7a0"], ["charcoal wool", "#44464f"]], sho = [["white sneakers", "#fff"], ["loafers", "#5a2c12"], ["chelsea boots", "#1f1a18"]];
    const $ = svg(card, `<path d="M150-10L50 280H250Z" fill="#fff" opacity=".07"/><ellipse cx="150" cy="268" rx="96" ry="13" fill="#2b2b30"/><g class="fit"></g>`);
    const g = $(".fit"); let o = [0, 0, 0], roll = 0, last = 0;
    const draw = () => {
      const [t, b, s] = [top[o[0]], bot[o[1]], sho[o[2]]];
      g.innerHTML = `<path d="M128 168L122 254H143L150 190L157 254H178L172 168Z" fill="${b[1]}"/><path d="M116 252H144V264H112Q110 256 116 252ZM156 252H184Q190 256 188 264H156Z" fill="${s[1]}" stroke="#0006"/><path d="M122 92Q150 84 178 92L198 110L206 178L190 180L182 128V176H118V128L110 180L94 178L102 110Z" fill="${t[1]}"/>${t[2] === 1 ? `<path d="M136 90L150 130L164 90Z" fill="#f3efe6"/><path d="M150 130V176M136 90L130 108L150 130L170 108L164 90" fill="none" stroke="#0008" stroke-width="2.5"/>` : t[2] === 2 ? `<g stroke="#0b2c22" stroke-width="3" opacity=".7"><path d="M118 110H182M118 130H182M118 150H182M130 92V176M150 92V176M170 92V176"/></g><path d="M150 92V126" stroke="#d9c98a" stroke-width="2.5"/>` : t[2] === 3 ? `<rect x="137" y="76" width="26" height="18" rx="5" fill="${t[1]}"/>` : t[2] === 4 ? `<path d="M150 90V176" stroke="#0007" stroke-width="2"/>${[104, 122, 140, 158].map(y => `<circle cx="150" cy="${y}" r="2.6" fill="#f2c46a"/>`).join("")}<rect x="139" y="82" width="22" height="11" rx="3" fill="${t[1]}"/>` : `<path d="M140 90L150 112L160 90" fill="none" stroke="#0005" stroke-width="2.5"/><path d="M150 112V176" stroke="#0002" stroke-width="2"/>`}<path d="M144 70H156V${t[2] === 3 ? 80 : 90}H144Z" fill="#a3683f"/><circle cx="150" cy="58" r="20" fill="#a3683f"/><path d="M129 58Q126 34 150 35T171 56Q164 46 148 46Q134 48 129 58Z" fill="#17120f"/><g fill="#dff3ff" fill-opacity=".35" stroke="#fff" stroke-width="2"><circle cx="142" cy="60" r="6.5"/><circle cx="159" cy="60" r="6.5"/></g><path d="M145 71q6 4 11 0" stroke="#17120f" stroke-width="2" fill="none"/>`;
      card.say(roll ? "..." : `${t[0]}, ${b[0]}, ${s[0]}`);
    };
    const mix = () => { o = [Math.floor(rnd(0, top.length)), Math.floor(rnd(0, bot.length)), Math.floor(rnd(0, sho.length))]; };
    draw(); card.say("Click for a new fit");
    return { poke() { roll = calm ? 1 : 700; }, tick(t, dt) { if (!roll) return; roll = Math.max(0, roll - dt); if (t - last > 85 || !roll) { last = t; mix(); draw(); } } };
  };

  /* ---------- electronics: solder six joints and light the neuron ---------- */
  W.solder = card => {
    bg(card, "#0e5c3a");
    const J = [[62, 112], [122, 92], [182, 112], [238, 150], [178, 206], [96, 206]];
    const $ = svg(card, `<rect width="300" height="300" fill="#0f6b43"/><g fill="none" stroke="#2fa36c" stroke-width="5" stroke-linejoin="round"><path d="M62 112L92 112L112 92H122L152 92L172 112H182L212 112L238 138V150V180L212 206H178H96L62 172V112"/><path d="M20 60H300M20 250H300M150 92V60M150 206V250" opacity=".45"/></g>
      <rect x="112" y="128" width="76" height="52" rx="5" fill="#16181d"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${122 + i * 14} 128v-8M${122 + i * 14} 180v8" stroke="#c9ccd3" stroke-width="5"/>`).join("")}<text x="150" y="159" font-size="13" font-weight="600" fill="#8b93a1" text-anchor="middle">NEURON-1</text>
      <g class="led"><circle cx="150" cy="60" r="34" fill="#ff9446" class="hl" opacity="0"/><path d="M138 66V56A12 12 0 0 1 162 56V66Z" class="bl" fill="#7a3b24" stroke="#14161f" stroke-width="2"/></g>
      ${J.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="13" fill="#d9a441"/><circle r="5.5" fill="#0a3b26"/><path class="jt" d="M-11 4Q-8-12 0-13T11 4Q0 11-11 4Z" fill="#dfe4ec" stroke="#8b93a1" stroke-width="1.5" opacity="0"/></g>`).join("")}
      <g class="sm" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"></g><g class="ir"><path d="M0 0L14-14" stroke="#c9ccd3" stroke-width="6" stroke-linecap="round"/><path d="M14-14L70-70" stroke="#f2b21b" stroke-width="15" stroke-linecap="round"/><path d="M14-14L24-24" stroke="#333" stroke-width="15"/></g>`);
    const jt = [...card.art.querySelectorAll(".jt")], ir = $(".ir"), hl = $(".hl"), bl = $(".bl"), sm = $(".sm"); let n = 0, pos = [...J[0]], done = 0;
    const order = []; card.say("Click the pads to solder them");
    return {
      move(x, y) { pos = [x, y]; }, leave() { const k = jt.findIndex((_, i) => !order.includes(i)); if (k >= 0) pos = J[k]; },
      poke(x, y, key) {
        if (done) { done = 0; order.length = 0; jt.forEach(j => j.setAttribute("opacity", 0)); card.say("New board"); return; }
        let best = -1, bd = key ? 1e9 : 60; J.forEach((p, i) => { const q = key ? i : Math.hypot(p[0] - x, p[1] - y); if (!order.includes(i) && q < bd) { bd = q; best = i; } }); if (best < 0) return;
        order.push(best); jt[best].setAttribute("opacity", 1); pos = J[best];
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", `M${J[best][0]} ${J[best][1] - 14}q-9-12 0-24t0-24`); sm.append(p);
        p.animate([{ opacity: .9 }, { opacity: 0, transform: "translateY(-24px)" }], { duration: 1300 }).onfinish = () => p.remove();
        if (order.length === 6) { done = 1; card.say("Circuit closed. It fires!"); } else card.say(`${order.length} of 6 joints`);
      },
      tick(t) {
        ir.setAttribute("transform", `translate(${pos[0]} ${pos[1]})`); const k = done ? (calm ? 1 : Math.pow(Math.max(0, Math.sin(t / 260)), 3)) : 0;
        hl.setAttribute("opacity", k * .75); bl.setAttribute("fill", done ? (k > .3 ? "#fff3d0" : "#ff9446") : "#7a3b24");
      }
    };
  };

  /* ---------- writing: lines from the blog, in a journal ---------- */
  W.journal = card => {
    bg(card, "#fdf8e7", "#5b4636");
    // EDIT: the lines that get written in the journal
    const Q = ["When I was a child, I never knew how fast I would become twenty-one.", "In this mysterious passage of life, I sympathize with crows.", "I am a casualty of military nomadism.", "I have realized that life is change.", "Hardwired by evolution to survive, they thrive through ingenuity."];
    const $ = svg(card, `<rect width="300" height="300" fill="#fdf8e7"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${56 + i * 30 * 300 / 290}H300" stroke="#bcd3ea" stroke-width="1.4"/>`).join("")}<path d="M38 0V300" stroke="#e88" stroke-width="1.6"/>${[60, 150, 240].map(y => `<circle cx="18" cy="${y}" r="7" fill="#0b0b0c"/>`).join("")}`);
    const p = document.createElement("div"); p.className = "hb-paper"; card.art.append(p); let i = 0, n = 0, next = 0;
    card.say("From my blog. Click to turn the page");
    return { poke() { i = (i + 1) % Q.length; n = 0; p.textContent = ""; }, tick(t) { if (n < Q[i].length && t > next) { n = calm ? Q[i].length : n + 1; p.textContent = Q[i].slice(0, n); next = t + rnd(28, 85); } } };
  };

  /* ---------- pet rats: one on the wheel, one after your pointer ---------- */
  W.rats = card => {
    bg(card, "#e9dcc3", "#4a3421");
    const rat = c => `<path d="M-26-4Q-46 0-50-18" fill="none" stroke="#e79aa8" stroke-width="4.5" stroke-linecap="round"/><path d="M-28 0Q-32-27-2-27Q18-28 34-9Q37-1 26 0Z" fill="${c}" stroke="#2b211a" stroke-width="2.5"/><circle cx="10" cy="-26" r="8" fill="#e79aa8" stroke="#2b211a" stroke-width="2.2"/><circle cx="23" cy="-14" r="2.4" fill="#111"/><circle cx="35" cy="-8" r="3" fill="#e0607a"/><path d="M28-6l14-3M28-4l14 2" stroke="#2b211a" stroke-width="1"/>`;
    const $ = svg(card, `<rect y="238" width="300" height="62" fill="#c9a877"/><path d="M0 238q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="#dcbf90"/>
      <g transform="translate(96 150)"><path d="M-34 92L0 0L34 92" stroke="#6d737d" stroke-width="7" fill="none" stroke-linecap="round"/><circle r="74" fill="#fff" fill-opacity=".5" stroke="#6d737d" stroke-width="6"/><g class="wh">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L${72 * Math.cos(i * .5236)} ${72 * Math.sin(i * .5236)}" stroke="#9aa1ab" stroke-width="2.5"/>`).join("")}<circle r="5" fill="#6d737d"/></g><g class="r1" transform="translate(0 70) scale(.95)">${rat("#8d8f98")}<path class="ft" stroke="#e79aa8" stroke-width="4.5" stroke-linecap="round"/></g></g>
      <g class="ch"></g><g class="r2">${rat("#fffaf2")}<path class="ft" stroke="#e79aa8" stroke-width="4.5" stroke-linecap="round"/></g>`);
    const wh = $(".wh"), r2 = $(".r2"), ch = $(".ch"), ft = [...card.art.querySelectorAll(".ft")]; let x = 220, aim = 220, dir = 1, ang = 0, fast = 1, ate = 0, bits = [];
    card.say("Click to drop cheese");
    return {
      move(a) { if (!bits.length) aim = clamp(a, 40, 262); }, poke(a) { bits.push({ x: clamp(a, 40, 262), y: 90 }); fast = 3; },
      tick(t, dt) {
        fast += (1 - fast) * .01; ang += dt * .12 * fast * (calm ? .1 : 1); wh.setAttribute("transform", `rotate(${-ang})`);
        bits.forEach(b => b.y = Math.min(258, b.y + dt * .28)); if (bits[0]) aim = bits[0].x;
        const d = aim - x; if (Math.abs(d) > 4) { dir = d < 0 ? -1 : 1; x += Math.sign(d) * Math.min(Math.abs(d), dt * .13); }
        else if (bits[0] && bits[0].y >= 250) { bits.shift(); ate++; card.say(`${ate} piece${ate > 1 ? "s" : ""} of cheese gone`); }
        const mv = Math.abs(d) > 4, f = (k, s) => `M${-16 + 6 * Math.sin(t / s)} 0v5M${14 - 6 * Math.sin(t / s)} 0v5`;
        ft[0].setAttribute("d", f(0, 45)); ft[1].setAttribute("d", mv ? f(0, 60) : "M-16 0v5M14 0v5");
        r2.setAttribute("transform", `translate(${x} ${262 + (mv ? Math.abs(Math.sin(t / 70)) * -3 : 0)}) scale(${dir} 1)`);
        ch.innerHTML = bits.map(b => `<path d="M${b.x - 13} ${b.y + 6}H${b.x + 13}V${b.y - 4}L${b.x - 13} ${b.y - 9}Z" fill="#ffd23f" stroke="#2b211a" stroke-width="2"/><circle cx="${b.x - 3}" cy="${b.y}" r="2.4" fill="#d9a21b"/><circle cx="${b.x + 6}" cy="${b.y + 2}" r="1.8" fill="#d9a21b"/>`).join("");
      }
    };
  };

  /* ---------- wire every card up ---------- */
  const live = new Map(), seen = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)), { rootMargin: "80px" });
  document.querySelectorAll(".hb").forEach(card => {
    const make = W[card.dataset.w]; if (!make) return;
    card.art = card.querySelector(".hb-art"); const say = card.querySelector(".hb-say");
    card.say = s => { if (say.textContent !== s) say.textContent = s; };
    card.tabIndex = 0; card.setAttribute("role", "button"); card.setAttribute("aria-label", card.querySelector("header").innerText.replace(/\s+/g, " "));
    if (card.dataset.w === "sail" || card.dataset.w === "bike" || card.dataset.w === "printer") say.setAttribute("aria-live", "off");
    const it = make(card) || {}; live.set(card, it);
    const VW = card.classList.contains("hb-wide") ? 618 : 300;
    const at = e => { const r = card.getBoundingClientRect(), s = Math.max(r.width / VW, r.height / 300); return [(e.clientX - r.left - r.width / 2) / s + VW / 2, (e.clientY - r.top - r.height / 2) / s + 150]; };
    card.addEventListener("click", e => it.poke && it.poke(...at(e)));
    card.addEventListener("pointermove", e => it.move && it.move(...at(e)));
    card.addEventListener("pointerleave", () => it.leave && it.leave());
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); it.poke && it.poke(VW * .6, 150, true); } });
    io.observe(card);
  });
  let last = performance.now();
  (function loop(t) {
    const dt = Math.min(50, t - last); last = t;
    seen.forEach(c => { const it = live.get(c); if (it && it.tick) it.tick(t, dt); });
    requestAnimationFrame(loop);
  })(last);
})();
