// Hobbies: one small interactive widget per hobby. Each entry in W gets its card and
// returns { tick(t, dt), poke(x, y), move(x, y), leave() }, all optional. x and y are in the
// card's own units: every card is 300 x 300.
(function () {
  const INK = "#14161f", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const svg = (card, body) => {
    card.art.innerHTML = `<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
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
    const $ = svg(card, `<g transform="translate(-160 0)">
      <circle cx="430" cy="78" r="22" fill="#f2b632"/>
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
      <g transform="translate(207 94) scale(.72)"><circle r="46" fill="#fffaf0" stroke="#3a1d16" stroke-width="4"/><path class="ndl" d="M0 6L0-33" stroke="#d01f2e" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="#3a1d16"/><text class="mph" y="30" font-size="15" font-weight="600" text-anchor="middle" fill="#3a1d16">0</text></g></g>`);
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

  /* ---------- food: the masala dabba and a tiramisu; click a spice or the dish ---------- */
  W.food = card => {
    bg(card, "#5c1030", "#ffe3b0");
    const S = [["Haldi", "turmeric", "#f2a81d"], ["Jeera", "cumin", "#8a5a2b"], ["Lal mirch", "red chilli", "#d12a1c"], ["Dhania", "coriander", "#a9a04a"], ["Rai", "mustard seed", "#33211a"], ["Garam masala", "warm spices", "#6b3a1c"], ["Elaichi", "cardamom", "#7fae57"]];
    const lady = y => Array.from({ length: 6 }, (_, i) => `<rect x="${62 + i * 30}" y="${y}" width="28" height="24" rx="11" fill="#e3b06f" stroke="#b57a38" stroke-width="2"/><path d="M${68 + i * 30} ${y + 8}h14" stroke="#f6d8a2" stroke-width="3" stroke-linecap="round"/>`).join("");
    const cream = y => `<path d="M58 ${y}q12-9 24 0t24 0 24 0 24 0 24 0 24 0 20 0V${y + 25}H58Z" fill="#fff6e2" stroke="#e7d2ac" stroke-width="2"/>`;
    const L = [["Ladyfingers", lady(222)], ["Soaked in espresso", `<rect x="62" y="234" width="178" height="12" rx="6" fill="#5b2c12" opacity=".75"/>`], ["Mascarpone", cream(200)], ["More ladyfingers", lady(174)], ["More espresso", `<rect x="62" y="186" width="178" height="12" rx="6" fill="#5b2c12" opacity=".75"/>`], ["More mascarpone", cream(150)],
      ["Dusted with cocoa", `<path d="M58 148q12-9 24 0t24 0 24 0 24 0 24 0 24 0 20 0v6H58Z" fill="#4a2512"/>` + Array.from({ length: 46 }, () => `<circle cx="${rnd(60, 240)}" cy="${rnd(134, 152)}" r="${rnd(1, 2.4)}" fill="#4a2512"/>`).join("")]];
    const pos = i => i ? [150 + 62 * Math.cos((i - 1) * Math.PI / 3), 162 + 62 * Math.sin((i - 1) * Math.PI / 3)] : [150, 162];
    const $ = svg(card, `<defs><radialGradient id="stl"><stop offset=".6" stop-color="#e8ebef"/><stop offset="1" stop-color="#9aa1ab"/></radialGradient></defs>
      <g transform="translate(-8 10.4) scale(.8)"><g fill="none" stroke="#ffb84d" stroke-opacity=".22" stroke-width="2">${[118, 126, 134].map(r => `<circle cx="150" cy="162" r="${r}" stroke-dasharray="3 9"/>`).join("")}</g>
      <circle cx="150" cy="162" r="106" fill="url(#stl)" stroke="#6d737d" stroke-width="3"/><circle cx="150" cy="162" r="97" fill="#c6cbd2"/>
      ${S.map((s, i) => { const [x, y] = pos(i); return `<g data-i="${i}"><circle cx="${x}" cy="${y}" r="29" fill="#f3f5f8" stroke="#7d848f" stroke-width="2.5"/><circle class="pile" cx="${x}" cy="${y}" r="24" fill="${s[2]}"/>${Array.from({ length: 26 }, () => { const a = rnd(0, 6.28), r = 22 * Math.sqrt(Math.random()); return `<ellipse cx="${x + r * Math.cos(a)}" cy="${y + r * Math.sin(a)}" rx="${i === 1 || i === 6 ? 3.6 : 1.8}" ry="${i === 6 ? 2.3 : 1.5}" transform="rotate(${rnd(0, 180)} ${x + r * Math.cos(a)} ${y + r * Math.sin(a)})" fill="${pick(["#ffffff55", "#00000040", "#00000026"])}"/>`; }).join("")}<circle class="rg" cx="${x}" cy="${y}" r="30" fill="none" stroke="#ffcf6b" stroke-width="4" opacity="0"/></g>`; }).join("")}<g class="dust"></g></g>
      <g transform="translate(144 134) scale(.55)"><g class="ly"></g><path d="M46 138V250Q46 256 52 256H248Q254 256 254 250V138" fill="#cfe8f3" fill-opacity=".28" stroke="#8fb4c4" stroke-width="5" stroke-linecap="round"/><path d="M60 154V226" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M30 262H270" stroke="#b57a38" stroke-width="8" stroke-linecap="round"/></g>`);
    const dust = $(".dust"), used = new Set();
    // the tiramisu starts half built; each click adds a layer, and one more eats it
    const ly = $(".ly"); let n = 0, next = 0;
    const layer = drop => {
      if (n >= L.length) { n = 0; ly.innerHTML = ""; card.say("Eaten. Start again?"); return; }
      const e = document.createElementNS("http://www.w3.org/2000/svg", "g"); e.innerHTML = L[n][1]; ly.append(e);
      if (drop && !calm) e.animate([{ transform: "translateY(-90px)", opacity: 0 }, { transform: "translateY(4px)", opacity: 1, offset: .75 }, { transform: "none" }], { duration: 420, easing: "ease-in" });
      n++; card.say(n === L.length ? "Dusted with cocoa. Chill overnight, then click to eat." : L[n - 1][0]);
    };
    layer(); layer(); layer();
    card.say("Click a spice, or the tiramisu");
    return {
      poke(x, y, key) {
        if (key ? next % 14 > 6 : x > 156 && y > 196) { next++; layer(true); return; }
        x = (x + 8) / .8; y = (y - 10.4) / .8;     // into the spice box's own units
        let i = key ? next++ % 14 : S.findIndex((_, k) => Math.hypot(pos(k)[0] - x, pos(k)[1] - y) < 31); if (i < 0) return;
        const [px, py] = pos(i); used.add(i);
        card.art.querySelector(`[data-i="${i}"] .rg`).setAttribute("opacity", 1);
        if (!calm) for (let k = 0; k < 16; k++) { const d = document.createElementNS("http://www.w3.org/2000/svg", "circle"); set(d, { cx: px, cy: py, r: rnd(1.5, 3.5), fill: S[i][2] }); dust.append(d); d.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${rnd(-60, 60)}px,${rnd(-90, -10)}px)`, opacity: 0 }], { duration: rnd(500, 1000), easing: "ease-out" }).onfinish = () => d.remove(); }
        if (used.size === 7) { card.say("All seven in. The tadka is ready."); setTimeout(() => { used.clear(); card.art.querySelectorAll(".rg").forEach(r => r.setAttribute("opacity", 0)); }, 1800); }
        else card.say(`${S[i][0]} (${S[i][1]})`);
      }
    };
  };

  /* ---------- archery: aim with the pointer, click to shoot ---------- */
  W.archery = card => {
    bg(card, "#cfe6ea", "#1f3324");
    const X = 196, Y = 140, R = 80, BX = 62, BY = 232;   // target centre and radius, and where the bow is held
    const rings = ["#fff", "#fff", "#26262b", "#26262b", "#3f8fd0", "#3f8fd0", "#dc3a30", "#dc3a30", "#f6cf3d", "#f6cf3d"];
    const shaft = (len, tip) => `<path d="M${-len} 0H0" stroke="#5b3a1e" stroke-width="3" stroke-linecap="round"/><path d="M${-len} 0l-8-6h9l7 6-7 6h-9Z" fill="#dc3a30"/>${tip ? '<path d="M8 0L-3-4.5V4.5Z" fill="#4a4d57"/>' : ""}`;
    const $ = svg(card, `
      <path d="M0 208Q80 188 160 200T300 194V300H0Z" fill="#8fbf6a"/><path d="M0 240Q120 222 300 236V300H0Z" fill="#74a952"/>
      <path d="M${X - 30} ${Y + 40}L${X - 56} 272M${X + 30} ${Y + 40}L${X + 56} 272M${X} ${Y}V258" stroke="#8b5a2b" stroke-width="8" stroke-linecap="round"/>
      <circle cx="${X}" cy="${Y}" r="${R + 6}" fill="#d9b978" stroke="#b08a48" stroke-width="3"/>
      ${rings.map((c, i) => `<circle cx="${X}" cy="${Y}" r="${R - i * 8}" fill="${c}" stroke="${i === 3 ? "#fff" : "#26262b"}" stroke-width=".8"/>`).join("")}
      <g class="hits"></g>
      <g class="aim" fill="none" stroke="#1f3324" stroke-width="2"><circle r="9" fill="#fff" fill-opacity=".35"/><path d="M-14 0h8M6 0h8M0-14v8M0 6v8"/></g>
      <g class="fly" opacity="0">${shaft(46, true)}</g>
      <g class="bow"><path class="str" fill="none" stroke="#fffaf0" stroke-width="1.8"/><path d="M-12-66Q-2-60 2-46Q22 0 2 46Q-2 60-12 66" fill="none" stroke="#7a3f1c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M12-11V11" stroke="#26262b" stroke-width="9" stroke-linecap="round"/><g class="nock">${shaft(52, true)}</g></g>
      <text class="pts" x="282" y="284" font-size="17" font-weight="600" text-anchor="end" fill="#fff"></text>`);
    const hits = $(".hits"), aim = $(".aim"), fly = $(".fly"), bow = $(".bow"), str = $(".str"), nock = $(".nock"), pts = $(".pts");
    let ax = X, ay = Y, tx = X, ty = Y, sx = X, sy = Y, shot = null, pull = 1, n = 0, sum = 0;
    const land = () => {
      const d = Math.hypot(shot.x - X, shot.y - Y), s = d > R ? 0 : 10 - Math.min(9, Math.floor(d / 8)), a = Math.atan2(shot.y - BY, shot.x - BX) * 57.3;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = shaft(30, false); g.setAttribute("transform", `translate(${shot.x} ${shot.y}) rotate(${a})`); hits.append(g);
      n++; sum += s; pts.textContent = `${sum} / ${n * 10}`; card.say(`${s === 10 ? "Bullseye" : s ? `${s} points` : "Missed"}. Total ${sum} after ${n} of 6 arrows`); shot = null;
    };
    card.say("Click to shoot");
    return {
      move(x, y) { tx = clamp(x, 70, 290); ty = clamp(y, 40, 250); }, leave() { tx = X; ty = Y; },
      poke(x, y, key) {
        if (shot || pull < .9) return;
        if (n >= 6) { n = sum = 0; hits.innerHTML = ""; pts.textContent = ""; }
        if (key) shot = { x: sx, y: sy, p: 0 }; else { tx = ax = clamp(x, 70, 290); ty = ay = clamp(y, 40, 250); shot = { x: ax + rnd(-7, 7), y: ay + rnd(-7, 7), p: 0 }; }
        pull = 0;
      },
      tick(t, dt) {
        const k = calm ? 0 : t; ax += (tx - ax) * .2; ay += (ty - ay) * .2;
        sx = ax + 9 * Math.sin(k / 610); sy = ay + 8 * Math.sin(k / 430 + 1);          // a hand is never quite steady
        aim.setAttribute("transform", `translate(${sx} ${sy})`);
        const to = shot || { x: sx, y: sy };
        bow.setAttribute("transform", `translate(${BX} ${BY}) rotate(${Math.atan2(to.y - BY, to.x - BX) * 57.3})`);
        if (shot) {
          shot.p = calm ? 1 : Math.min(1, shot.p + dt / 300);
          const p = shot.p, at = q => [BX + (shot.x - BX) * q, BY + (shot.y - BY) * q - 34 * Math.sin(Math.PI * q)], [x, y] = at(p), [u, v] = at(p - .03);
          set(fly, { opacity: p < 1 ? 1 : 0, transform: `translate(${x} ${y}) rotate(${Math.atan2(y - v, x - u) * 57.3})` });
          if (p >= 1) land();
        } else pull = calm ? 1 : Math.min(1, pull + dt / 450);
        const b = -12 - 26 * pull; str.setAttribute("d", `M-12-66L${b} 0L-12 66`);
        set(nock, { opacity: shot ? 0 : Math.min(1, pull * 2), transform: `translate(${b + 60} 0)` });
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

  /* ---------- pets: every animal I have kept, all together; click one ---------- */
  W.pets = card => {
    bg(card, "#f6ecd6", "#3a2a1c");
    const O = 'stroke="#2b211a" stroke-width="1.6" stroke-linejoin="round"';
    const S = 1.2;                                // how big the animals are drawn
    // EDIT: the animals. k is how each one moves: walk, bird, fish, eel or shrimp
    const A = [
      { n: "Guinea pig", k: "walk", x: 60, y: 148, art: `<ellipse cx="-2" cy="2" rx="25" ry="15" fill="#c8874a" ${O}/><ellipse cx="15" cy="1" rx="9" ry="10" fill="#f3e2c4"/><ellipse cx="7" cy="-12" rx="5" ry="3.5" fill="#9c5d33" ${O}/><circle cx="16" cy="-4" r="2.2" fill="#111"/><circle cx="23" cy="2" r="1.6" fill="#d77a8a"/><path d="M-14 16v3M10 16v3" stroke="#d77a8a" stroke-width="3" stroke-linecap="round"/>` },
      { n: "Fancy rat", k: "walk", x: 148, y: 148, art: `<g transform="translate(-2 12) scale(.8)"><path d="M-26-4Q-46 0-50-18" fill="none" stroke="#e79aa8" stroke-width="4.5" stroke-linecap="round"/><path d="M-28 0Q-32-27-2-27Q18-28 34-9Q37-1 26 0Z" fill="#fffaf2" stroke="#2b211a" stroke-width="2.2"/><path d="M4-26Q18-28 34-9Q37-1 26 0Q10-8 4-26Z" fill="#6f727c"/><circle cx="10" cy="-26" r="8" fill="#6f727c" stroke="#2b211a" stroke-width="2"/><circle cx="23" cy="-14" r="2.4" fill="#111"/><circle cx="35" cy="-8" r="3" fill="#e0607a"/><path d="M-14 0v5M14 0v5" stroke="#e79aa8" stroke-width="4.5" stroke-linecap="round"/></g>` },
      { n: "Rabbits", k: "walk", x: 232, y: 148, art: `<circle cx="-23" cy="4" r="5" fill="#fff" ${O}/><ellipse cx="-4" cy="4" rx="21" ry="15" fill="#b9a58f" ${O}/><g transform="rotate(-16 10 -18)"><ellipse cx="10" cy="-20" rx="4.5" ry="13" fill="#b9a58f" ${O}/><ellipse cx="10" cy="-20" rx="2" ry="8" fill="#e9a3ad"/></g><g transform="rotate(12 18 -18)"><ellipse cx="18" cy="-20" rx="4.5" ry="13" fill="#b9a58f" ${O}/><ellipse cx="18" cy="-20" rx="2" ry="8" fill="#e9a3ad"/></g><circle cx="15" cy="-4" r="10" fill="#b9a58f" ${O}/><circle cx="18" cy="-6" r="2.2" fill="#111"/><circle cx="24.5" cy="-1" r="1.5" fill="#d77a8a"/>` },
      { n: "Budgies", k: "bird", x: 122, y: 74, art: `<path d="M-6 12L-18 25L-12 27L-1 15Z" fill="#2c6fb0" ${O}/><ellipse cx="0" cy="3" rx="12" ry="16" transform="rotate(-12)" fill="#7ccb3b" ${O}/><path d="M-8-3Q-13 10-4 16Q2 6 0-3Z" fill="#5a9f2a" ${O}/><circle cx="3" cy="-14" r="9" fill="#f5e04a" ${O}/><path d="M-5-18q3 2 6 0M-6-13q3 2 6 0" stroke="#222" stroke-width="1.2" fill="none"/><circle cx="7" cy="-8" r="2" fill="#5b5bd6"/><path d="M11-16Q17-13 11-9Z" fill="#e9b98a" stroke="#2b211a" stroke-width="1"/><circle cx="6" cy="-16" r="1.6" fill="#111"/><path d="M-2 18v4M4 18v4" stroke="#e79aa8" stroke-width="2"/>` },
      { n: "Rose-ringed parakeets", k: "bird", x: 182, y: 74, art: `<path d="M-5 12L-25 27L-20 30L0 15Z" fill="#4f9a3a" ${O}/><ellipse cx="0" cy="3" rx="11" ry="16" transform="rotate(-12)" fill="#6cc24a" ${O}/><circle cx="3" cy="-14" r="9" fill="#6cc24a" ${O}/><path d="M-5-8Q4-3 12-10" stroke="#f29bb0" stroke-width="1.8" fill="none"/><path d="M-5-6Q4-1 12-8" stroke="#111" stroke-width="2.2" fill="none"/><path d="M10-17Q19-16 15-7Q13-10 10-9Z" fill="#d62828" stroke="#2b211a" stroke-width="1"/><circle cx="6" cy="-16" r="2" fill="#111" stroke="#f0a040" stroke-width="1"/><path d="M-2 18v4M4 18v4" stroke="#8a8f98" stroke-width="2"/>` },
      { n: "Finches", k: "bird", x: 243, y: 74, art: `<path d="M-11 6L-25 1L-23 9L-10 11Z" fill="#222" ${O}/><path d="M-21 3v6M-16 4v6" stroke="#fff" stroke-width="1.4"/><ellipse cx="0" cy="5" rx="13" ry="12" fill="#9b9b9b" ${O}/><ellipse cx="4" cy="10" rx="8" ry="5.5" fill="#f4eadb"/><circle cx="7" cy="-7" r="8" fill="#a7a7a7" ${O}/><circle cx="9" cy="-4" r="3.4" fill="#f08a3c"/><path d="M5-11v6" stroke="#111" stroke-width="1.3"/><path d="M13-10L20-7L13-4Z" fill="#ef5a2a" stroke="#2b211a" stroke-width="1"/><circle cx="9" cy="-9" r="1.6" fill="#111"/><path d="M-2 17v5M4 17v5" stroke="#ef8a5a" stroke-width="2"/>` },
      { n: "Angelfish", k: "fish", x: 58, y: 217, art: `<g transform="scale(.78)"><path d="M-4-8Q2-28 8-34Q10-18 8-7Z" fill="#dcd6c4" ${O}/><path d="M-4 8Q2 28 8 34Q10 18 8 7Z" fill="#dcd6c4" ${O}/><path d="M-14 0L-27-11L-24 0L-27 11Z" fill="#dcd6c4" ${O}/><path d="M-16 0Q-4-16 16-2Q18 0 16 2Q-4 16-16 0Z" fill="#f1eee4" ${O}/><path d="M-7-9V9M3-9V9" stroke="#222" stroke-width="2.6"/><circle cx="10" cy="-2" r="1.9" fill="#111"/></g>` },
      { n: "Cichlids", k: "fish", x: 146, y: 216, art: `<path d="M-18 0L-30-10L-27 0L-30 10Z" fill="#2f56b8" ${O}/><path d="M-12-7Q0-18 14-8Z" fill="#2f56b8" ${O}/><ellipse rx="19" ry="10" fill="#4f7fe0" ${O}/><path d="M-8-8V8M-1-10V10M6-9V9" stroke="#23408f" stroke-width="2.4" opacity=".75"/><circle cx="12" cy="-2" r="2" fill="#111"/><path d="M17 3h3" stroke="#2b211a" stroke-width="1.2"/>` },
      { n: "Parrot fish", k: "fish", x: 232, y: 216, art: `<path d="M-14 0L-25-9L-22 0L-25 9Z" fill="#ff8a3d" ${O}/><path d="M-8-10Q2-19 10-10Z" fill="#ff6a1f" ${O}/><ellipse rx="15" ry="13" fill="#ff7a2f" ${O}/><path d="M13 1q4 0 3 4q-3 0-3-4" fill="#ffb36b" stroke="#2b211a" stroke-width="1"/><circle cx="7" cy="-4" r="2.6" fill="#fff"/><circle cx="7.6" cy="-4" r="1.4" fill="#111"/><path d="M-2 4q4 5 8 1" fill="#ff9a50" stroke="#2b211a" stroke-width="1"/>` },
      { n: "Eels", k: "eel", x: 96, y: 264, art: `<path class="eb" fill="none" stroke="#2b211a" stroke-width="9" stroke-linecap="round"/><path class="eb" fill="none" stroke="#5d6b45" stroke-width="6" stroke-linecap="round"/><g class="eh"><ellipse rx="6" ry="4.5" fill="#5d6b45" ${O}/><circle cx="2" cy="-1.5" r="1.4" fill="#fff"/></g>` },
      { n: "Shrimp", k: "shrimp", x: 202, y: 264, art: `<g class="an"><path d="M13-3Q28-14 33-23M13-1Q30-6 37-9" fill="none" stroke="#e3342f" stroke-width="1.2"/></g><path d="M-4 4v6M2 4v6M8 3v5" stroke="#c0281f" stroke-width="1.3"/><path d="M-18-2L-27-9L-26 6Z" fill="#e3342f" ${O}/><path d="M-18-2Q-8-12 6-8Q16-4 14 5Q4 2-6 4Q-14 6-18-2Z" fill="#e3342f" ${O}/><path d="M-10-6q2 5 0 9M-3-8q2 6 0 11M4-8q2 6 0 11" stroke="#a91d17" stroke-width="1" fill="none"/><circle cx="11" cy="-3" r="1.6" fill="#111"/>` }
    ];
    const bubbles = Array.from({ length: 7 }, (_, i) => ({ x: 20 + i * 42 + rnd(-8, 8), y: rnd(186, 300), r: rnd(1.5, 3.2), s: rnd(.012, .025) }));
    const $ = svg(card, `<defs><linearGradient id="petWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3d1"/><stop offset="1" stop-color="#1f5f86"/></linearGradient></defs>
      <rect width="300" height="300" fill="#f6ecd6"/><path d="M300 98Q190 104 84 100" fill="none" stroke="#8b5a2b" stroke-width="5" stroke-linecap="round"/>
      <path d="M0 170Q75 162 150 168T300 166V190H0Z" fill="#9cc069"/><rect y="180" width="300" height="120" fill="url(#petWater)"/>
      <path d="M0 180q12-5 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0" fill="none" stroke="#bfe8f3" stroke-width="2"/>
      <path d="M0 293q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0V300H0Z" fill="#e6cf98"/>
      <g class="bub" fill="none" stroke="#d8f3fb" stroke-width="1"></g>
      ${A.map((a, i) => `<g class="pet" data-i="${i}">${a.art}</g>`).join("")}`);
    const g = [...card.art.querySelectorAll(".pet")], bub = $(".bub");
    A.forEach((a, i) => { a.g = g[i]; a.ph = rnd(0, 6.28); a.hop = 0; a.eb = [...g[i].querySelectorAll(".eb")]; a.eh = g[i].querySelector(".eh"); a.an = g[i].querySelector(".an"); });
    card.say("Click an animal");
    return {
      poke(x, y) {
        const a = A.reduce((b, c) => Math.hypot(c.x - x, c.y - y) < Math.hypot(b.x - x, b.y - y) ? c : b);
        a.hop = 1; card.say("Hello!");
      },
      tick(t, dt) {
        const T = calm ? 0 : t;
        A.forEach(a => {
          a.hop = Math.max(0, a.hop - dt / 750);
          const j = Math.sin(Math.PI * a.hop), w = T / 1000 + a.ph;
          let dx = 0, dy = 0, r = 0, sy = 1;
          if (a.k === "walk") { sy = 1 + .04 * Math.sin(w * 2.6); dy = -16 * j; }
          if (a.k === "bird") { dy = -1.5 * Math.abs(Math.sin(w * 1.7)) - 18 * j; r = 4 * Math.sin(w * 1.1) + 10 * j; }
          if (a.k === "fish") { dx = 9 * Math.sin(w * .7) + 22 * j; dy = 3 * Math.sin(w * 1.4); r = 3 * Math.sin(w * 4); }
          if (a.k === "shrimp") { dx = 4 * Math.sin(w * .5) - 12 * j; dy = -8 * j; a.an.setAttribute("transform", `rotate(${4 * Math.sin(w * 5)} 13 -2)`); }
          if (a.k === "eel") {
            dx = 6 * Math.sin(w * .5) + 18 * j;
            const amp = 4 + 4 * j, pts = Array.from({ length: 16 }, (_, k) => { const px = -32 + k * 4; return [px, amp * Math.sin(px / 7 - w * 4)]; });
            const d = "M" + pts.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L");
            a.eb.forEach(e => e.setAttribute("d", d)); const h = pts[15]; a.eh.setAttribute("transform", `translate(${h[0] + 4} ${h[1]})`);
          }
          a.g.setAttribute("transform", `translate(${a.x + dx} ${a.y + dy}) rotate(${r}) scale(${S}) translate(0 15) scale(1 ${sy}) translate(0 -15)`);
        });
        bubbles.forEach(b => { if (!calm) b.y -= dt * b.s; if (b.y < 184) { b.y = 298; b.x = rnd(10, 290); } });
        bub.innerHTML = bubbles.map(b => `<circle cx="${(b.x + 2 * Math.sin(b.y / 9)).toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.r.toFixed(1)}"/>`).join("");
      }
    };
  };

  /* ---------- philosophy: three glowing busts; click one to hear the idea ---------- */
  W.ideas = card => {
    bg(card, "#07101f", "#d9fbff");
    const C = "#5ef2ff";
    const face = (w, top, chin, jaw) => `M0 ${top}C${w * .7} ${top} ${w} ${top * .6} ${w} -4C${w} ${chin * .45} ${jaw} ${chin} 0 ${chin}C${-jaw} ${chin} ${-w} ${chin * .45} ${-w} -4C${-w} ${top * .6} ${-w * .7} ${top} 0 ${top}Z`;
    const shoulders = `M-92 150Q-88 82-40 66Q-22 60-14 62M14 62Q22 60 40 66Q88 82 92 150`;
    // EDIT: who, and the idea each one stands for
    const B = [
      { n: "Elon Musk", idea: "Reason from first principles", w: 34, f: face(34, -46, 46, 21), mouth: true,
        hair: `<path d="M-34-12Q-38-50-2-52Q34-52 36-12Q30-36 4-40Q-22-40-34-12Z"/>`,
        wear: `<path d="M-40 66L-16 112L-9 74M40 66L16 112L9 74M-14 62L0 82L14 62"/>` },
      { n: "Peter Thiel", idea: "Go from zero to one", w: 30, f: face(30, -46, 46, 14), mouth: true,
        hair: `<path d="M-30-14Q-34-44-6-48Q26-50 31-16Q26-34 8-38L-6-36Q-22-34-30-14Z"/><path d="M-12-47Q-8-41-10-36" fill="none"/>`,
        wear: `<path d="M-38 66L-14 110L-8 72M38 66L14 110L8 72M-14 62L-4 80M14 62L4 80"/>` },
      { n: "Fyodor Dostoevsky", idea: "A new step is what people fear most", w: 31, f: face(31, -52, 40, 16), mouth: false,
        hair: `<path d="M-31-4Q-37-30-22-40M31-4Q37-30 22-40M-14-36q14-5 28 0M-10-42q10-3 20 0" fill="none"/>`,
        wear: `<path d="M-30 4Q-32 40-12 74Q0 86 12 74Q32 40 30 4Q24 30 0 30Q-24 30-30 4Z"/><path d="M-14 20Q0 12 14 20Q6 26 0 22Q-6 26-14 20Z"/><path d="M-40 66L-20 104M40 66L20 104" fill="none"/>` }
    ];
    const bust = (b, i) => `<g class="bu">
      <clipPath id="ipF${i}"><path d="${b.f}"/></clipPath>
      <g filter="url(#ipGlow)" fill="none" stroke="${C}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M-92 150Q-88 82-40 66L-14 40H14L40 66Q88 82 92 150Z" fill="#07101f" stroke="none"/><path d="${shoulders}"/><path d="M-13 40L-14 62M13 40L14 62"/>
        <ellipse cx="${-b.w}" cy="-2" rx="5" ry="10"/><ellipse cx="${b.w}" cy="-2" rx="5" ry="10"/>
        <path d="${b.f}" fill="#07101f"/>
        <g clip-path="url(#ipF${i})" stroke-width="1" opacity=".22">${Array.from({ length: 13 }, (_, k) => `<path d="M-40 ${-50 + k * 8}H40"/>`).join("")}<ellipse rx="12" ry="60"/><ellipse rx="24" ry="60"/></g>
        <g fill="${C}" fill-opacity=".12">${b.hair}${b.wear}</g>
        <path d="M-21-17q8-4 15 0M21-17q-8-4-15 0M0-4L-5 12H4"/>
        ${b.mouth ? `<path class="mo" d="M-10 25H10"/>` : `<path class="mo" d="M-6 25H6" opacity="0"/>`}
        <g class="ey" fill="${C}" stroke="none"><circle cx="-12" cy="-7" r="3"/><circle cx="12" cy="-7" r="3"/></g>
        <rect x="-66" y="150" width="132" height="8" rx="1"/><path d="M-66 154H-84V140M66 154H84V140" stroke-width="1" opacity=".5"/>
      </g></g>`;
    const $ = svg(card, `<defs><filter id="ipGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <linearGradient id="ipScan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C}" stop-opacity="0"/><stop offset=".5" stop-color="${C}" stop-opacity=".16"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></linearGradient></defs>
      <g stroke="#123049" stroke-width="1">${Array.from({ length: 10 }, (_, k) => `<path d="M${k * 31} 0V300"/>`).join("")}${Array.from({ length: 10 }, (_, k) => `<path d="M0 ${k * 31}H300"/>`).join("")}</g>
      <g class="all">${B.map(bust).join("")}</g><rect class="scan" width="300" height="30" fill="url(#ipScan)"/>
      <text class="nm" x="150" y="260" font-size="16" font-weight="600" text-anchor="middle" fill="#d9fbff"></text><text class="id" x="150" y="280" font-size="12.5" text-anchor="middle" fill="${C}"></text>`);
    const g = [...card.art.querySelectorAll(".bu")], scan = $(".scan"), all = $(".all"), nm = $(".nm"), id = $(".id");
    const SPOT = [[150, 106, .82, 1], [246, 124, .6, .4], [54, 124, .6, .4]];   // front, right, left: x, y, size, opacity
    const at = B.map((_, i) => [...SPOT[i]]);
    let on = 0, picked = 0, next = 4000;
    const pick = i => { on = i; all.appendChild(g[i]); nm.textContent = B[i].n; id.textContent = B[i].idea; card.say(`${B[i].n}: ${B[i].idea}`); };
    pick(0);
    return {
      poke(x) { pick((on + (x < 90 ? 2 : 1)) % 3); picked = performance.now(); },
      tick(t, dt) {
        if (!calm && t > next && t - picked > 8000) { pick((on + 1) % 3); next = t + 4000; }
        scan.setAttribute("y", calm ? -40 : 20 + (t / 12) % 280);
        g.forEach((el, i) => {
          const a = i === on;
          const to = SPOT[(i - on + 3) % 3], p = at[i]; to.forEach((v, k) => p[k] += (v - p[k]) * (calm ? 1 : 1 - Math.exp(-dt / 130)));
          el.setAttribute("transform", `translate(${p[0]} ${p[1]}) scale(${p[2]})`); el.setAttribute("opacity", p[3]);
          const blink = (t + i * 1300) % 3700 < 140;
          el.querySelector(".ey").setAttribute("transform", blink ? "translate(0 -7) scale(1 .2) translate(0 7)" : "");
          const mo = el.querySelector(".mo");
          if (B[i].mouth) mo.setAttribute("d", a && !calm ? `M-10 25Q0 ${25 + 5 * Math.abs(Math.sin(t / 90))} 10 25` : "M-10 25H10");
        });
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
    const at = e => { const r = card.getBoundingClientRect(), s = Math.max(r.width, r.height) / 300; return [(e.clientX - r.left - r.width / 2) / s + 150, (e.clientY - r.top - r.height / 2) / s + 150]; };
    card.addEventListener("click", e => it.poke && it.poke(...at(e)));
    card.addEventListener("pointermove", e => it.move && it.move(...at(e)));
    card.addEventListener("pointerleave", () => it.leave && it.leave());
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); it.poke && it.poke(180, 150, true); } });
    io.observe(card);
  });
  let last = performance.now();
  (function loop(t) {
    const dt = Math.min(50, t - last); last = t;
    seen.forEach(c => { const it = live.get(c); if (it && it.tick) it.tick(t, dt); });
    requestAnimationFrame(loop);
  })(last);
})();
