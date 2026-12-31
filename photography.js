// The photos on Photography, arranged as a DNA double helix. The photos are the links inside #helix, each shown once:
// the first two are the first pair, the next two the second pair, and so on along the helix.
// The helix turns slowly until a photo is clicked, then stays still. Drag it (or use the arrow keys) to turn it yourself.
// An opened photo has left and right arrows to move to the next one without closing it.
(function () {
  const SPEED = .2;                  // how fast it turns, in radians per second (.2 is about half a minute per turn)
  const TWIST = Math.PI * .2;        // how far each pair is turned from the one before it
  const FRONT = 1.31, EYE = 4.2;     // how much bigger things look at the very front; how far away the viewer is

  const helix = document.getElementById("helix"), stage = helix.parentElement;
  const cards = [...helix.querySelectorAll("a")], imgs = cards.map(c => c.querySelector("img"));
  if (!cards.length) return;
  const pairs = Math.ceil(cards.length / 2);
  cards.forEach(c => { c.draggable = false; });

  // the helix shows small copies made here: full-size photos would shimmer as they move, and use a lot of memory
  imgs.forEach(async img => {
    try {
      await img.decode();
      const fit = 420 / Math.min(img.naturalWidth, img.naturalHeight);
      if (fit >= 1) return;                              // already small
      const c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = Math.round(img.naturalWidth * fit); c.height = Math.round(img.naturalHeight * fit);
      x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(done => c.toBlob(done, "image/jpeg", .9));
      img.src = URL.createObjectURL(blob);
    } catch (e) { /* keep the original */ }
  });

  /* ---------- the shape ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let phase = .5, open = -1;
  let W, H, R, gap, cw, ch, ax, ay;                      // R: radius. gap: between pairs. cw, ch: a card. ax, ay: direction of the axis

  // wide windows: the helix lies across the page at a slight slope. Tall ones: it stands upright
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    const wide = W > H * .9, slope = wide ? -.16 : Math.PI / 2;
    ax = Math.cos(slope); ay = Math.sin(slope);
    if (wide) {
      const length = Math.min(W * .62, 780);
      gap = length / pairs; cw = gap * .76; ch = cw * 1.25;
      R = Math.min(length * .17, (H / 2 - Math.abs(ay) * length / 2 - 16) / FRONT - ch / 2);
    } else {
      gap = H * .74 / pairs; ch = gap * .9; cw = ch * 1.05;
      R = Math.min(gap * pairs * .17, (W / 2 - 8) / FRONT - cw / 2);
    }
    R = Math.max(40, R);
    cards.forEach(c => { c.style.width = cw + "px"; c.style.height = ch + "px"; });
    place();
  }

  function place() {
    cards.forEach((c, i) => {
      const k = i >> 1, turned = phase + k * TWIST + (i % 2) * Math.PI;   // the two photos of a pair face each other
      const near = Math.sin(turned), size = EYE / (EYE - near);           // near: 1 at the very front, -1 at the back
      const along = (k - (pairs - 1) / 2) * gap, off = Math.cos(turned) * R * size;
      const x = W / 2 + ax * along - ay * off, y = H / 2 + ay * along + ax * off;
      c.style.transform = `translate(${x - cw / 2}px, ${y - ch / 2}px) scale(${size})`;
      c.style.zIndex = Math.round(100 + near * 50);
      imgs[i].style.opacity = .38 + .62 * (near + 1) / 2;
    });
  }
  function turn(by) { phase = (phase + by) % (2 * Math.PI); place(); }

  /* ---------- turning ---------- */
  let spinning = !still.matches, last = 0;               // never by itself for people who prefer less motion
  function frame(now) {
    if (!spinning) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!from) turn(-SPEED * dt);                        // wait while the helix is held
    requestAnimationFrame(frame);
  }

  /* ---------- dragging ---------- */
  let from = null, dragged = false;
  stage.addEventListener("pointerdown", e => {
    if (e.button || !e.isPrimary) return;
    from = { id: e.pointerId, x: e.clientX, y: e.clientY, phase }; dragged = false;
  });
  stage.addEventListener("pointermove", e => {
    if (!from || e.pointerId !== from.id) return;
    if (!e.buttons) { drop(); return; }                  // let go outside the window
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (!dragged) {
      if (Math.hypot(dx, dy) < 5) return;                // a small wobble is still a click
      dragged = true; stage.classList.add("dragging"); stage.setPointerCapture(from.id);
    }
    // across the helix: the front follows the cursor. Along it: the twist travels with the cursor
    const along = dx * ax + dy * ay, across = dy * ax - dx * ay;
    phase = (from.phase - across / (R * FRONT) - along * TWIST / gap) % (2 * Math.PI); place();
  });
  function drop() {
    from = null; stage.classList.remove("dragging");
    setTimeout(() => { dragged = false; });              // after the click that ends a drag, which is ignored below
  }
  stage.addEventListener("pointerup", drop);
  stage.addEventListener("pointercancel", drop);
  stage.addEventListener("dragstart", e => e.preventDefault());

  new ResizeObserver(measure).observe(stage);
  measure(); requestAnimationFrame(frame);

  /* ---------- the opened photo ---------- */
  const viewer = document.createElement("div");
  viewer.className = "viewer"; viewer.hidden = true;
  viewer.setAttribute("role", "dialog"); viewer.setAttribute("aria-modal", "true"); viewer.setAttribute("aria-label", "Photo");
  viewer.innerHTML = '<button class="viewer-close" type="button" aria-label="Close photo">&times;</button>' +
    '<button class="viewer-step prev" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button><img alt="">' +
    '<button class="viewer-step next" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 8 8-8 8"/></svg></button>';
  document.body.append(viewer);
  const big = viewer.querySelector("img"), closeBtn = viewer.querySelector(".viewer-close");

  // the photo grows out of its card
  function grow(card) {
    const from = card.getBoundingClientRect(), to = big.getBoundingClientRect();
    if (still.matches || !to.width || !to.height) return;
    const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2;
    big.animate([
      { transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})`, opacity: .4 },
      { transform: "none", opacity: 1 }
    ], { duration: 550, easing: "cubic-bezier(.2, .8, .2, 1)" });
  }
  async function show(i, by = 0) {                       // by: -1 or 1 when moving from the photo already open
    open = (i + cards.length) % cards.length; spinning = false;
    const card = cards[open], mine = open;
    if (!by) { big.style.visibility = "hidden"; viewer.hidden = false; closeBtn.focus({ preventScroll: true }); }
    const ready = new Image(); ready.src = card.href;
    try { await ready.decode(); } catch (e) { /* a missing file still shows its description */ }
    if (open !== mine) return;                           // closed, or moved on, while this one loaded
    big.src = card.href; big.alt = card.querySelector("img").alt; big.style.visibility = "";
    if (!by) grow(card);
    else if (!still.matches) big.animate([{ transform: `translateX(${by * 28}px)`, opacity: .3 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
    [open + 1, open - 1].forEach(n => { new Image().src = cards[(n + cards.length) % cards.length].href; });   // so the arrows feel instant
  }
  function close() {
    const card = cards[open];
    viewer.hidden = true; open = -1;
    card.focus({ preventScroll: true });
  }

  stage.addEventListener("click", e => {
    if (dragged) { e.preventDefault(); return; }   // that was a drag, not a click
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let "open in a new tab" work
    const i = cards.indexOf(e.target.closest("#helix a"));
    if (i < 0) return;
    e.preventDefault(); show(i);
  });
  viewer.addEventListener("click", e => {
    const arrow = e.target.closest(".viewer-step");
    if (arrow) { const by = arrow.classList.contains("next") ? 1 : -1; show(open + by, by); } else close();
  });
  document.addEventListener("keydown", e => {
    if (viewer.hidden) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") turn(-TWIST / 2);
      if (e.key === "ArrowLeft") turn(TWIST / 2);
      return;
    }
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(open + 1, 1);
    if (e.key === "ArrowLeft") show(open - 1, -1);
    if (e.key === "Tab") {                               // keep the focus on the photo's own buttons
      const all = [...viewer.querySelectorAll("button")], at = all.indexOf(document.activeElement);
      e.preventDefault(); all[(at + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
    }
  });
})();
