// The ring of photos on Photography. The photos are the links inside #ring, each shown once.
// The ring turns slowly until a photo is clicked, then stays still. Drag it (or use the arrow keys) to turn it yourself.
// An opened photo has left and right arrows to move to the next one without closing it.
(function () {
  const SPEED = 5;       // degrees per second
  const REACH = 28;      // px: a click this close to a thin, edge-on card still counts

  const ring = document.getElementById("ring"), stage = ring.parentElement;
  const cards = [...ring.querySelectorAll("a")];
  if (!cards.length) return;

  const step = 360 / cards.length;
  cards.forEach((c, i) => { c.style.setProperty("--a", i * step + "deg"); c.draggable = false; });

  // the ring shows small copies made here: full-size photos would shimmer as they turn, and use a lot of memory
  cards.forEach(async a => {
    const img = a.querySelector("img");
    try {
      await img.decode();
      const scale = 1.4 * Math.min(2, devicePixelRatio || 1);
      const w = a.offsetWidth * scale, h = a.offsetHeight * scale;
      const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      if (fit >= 1) return;                              // already small
      const c = document.createElement("canvas"), x = c.getContext("2d");
      const thin = .6;                                   // cards are always seen at a slant, so keep fewer pixels across
      c.width = Math.round(w * thin); c.height = Math.round(h); x.scale(c.width / w, c.height / h);
      x.imageSmoothingQuality = "high";
      x.drawImage(img, (w - img.naturalWidth * fit) / 2, (h - img.naturalHeight * fit) / 2, img.naturalWidth * fit, img.naturalHeight * fit);
      const blob = await new Promise(done => c.toBlob(done, "image/jpeg", .9)), src = URL.createObjectURL(blob);
      img.src = src; img.style.objectFit = "fill";
    } catch (e) { /* keep the original */ }
  });

  /* ---------- turning ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let angle = step / 2 - 90, open = -1;                  // start with the first photo at the front, just right of the middle

  function place() {
    ring.style.setProperty("--turn", angle + "deg");
    // the left half of the ring shows the backs of the cards: flip those so no photo reads mirrored
    cards.forEach((c, i) => c.classList.toggle("back", Math.cos((angle + i * step) * Math.PI / 180) < 0));
  }
  function turn(by) { angle = (angle + by) % 360; place(); }
  place();

  let spinning = !still.matches, last = 0;               // never by itself for people who prefer less motion
  function frame(now) {
    if (!spinning) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!from) turn(SPEED * dt);                         // wait while the ring is held
    requestAnimationFrame(frame);
  }

  /* ---------- dragging ---------- */
  let from = null, dragged = false;
  stage.addEventListener("pointerdown", e => {
    if (e.button || !e.isPrimary) return;
    from = { id: e.pointerId, x: e.clientX, angle }; dragged = false;
  });
  stage.addEventListener("pointermove", e => {
    if (!from || e.pointerId !== from.id) return;
    if (!e.buttons) { drop(); return; }                  // let go outside the window
    if (!dragged) {
      if (Math.abs(e.clientX - from.x) < 5) return;      // a small wobble is still a click
      dragged = true; stage.classList.add("dragging"); stage.setPointerCapture(from.id);
    }
    // the front of the ring keeps up with the cursor
    const reach = parseFloat(getComputedStyle(stage).getPropertyValue("--reach")) * cards[0].offsetHeight;
    angle = (from.angle + (e.clientX - from.x) / reach * 180 / Math.PI) % 360; place();
  });
  function drop() {
    from = null; stage.classList.remove("dragging");
    setTimeout(() => { dragged = false; });              // after the click that ends a drag, which is ignored below
  }
  stage.addEventListener("pointerup", drop);
  stage.addEventListener("pointercancel", drop);
  stage.addEventListener("dragstart", e => e.preventDefault());

  requestAnimationFrame(frame);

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

  // the card under the pointer, or else the nearest one within reach
  function cardAt(e) {
    const hit = e.target.closest("#ring a");
    if (hit) return cards.indexOf(hit);
    let best = -1, near = REACH;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      if (d < near) { near = d; best = i; }
    });
    return best;
  }
  stage.addEventListener("click", e => {
    if (dragged) { e.preventDefault(); return; }   // that was a drag, not a click
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let "open in a new tab" work
    const i = cardAt(e);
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
      if (e.key === "ArrowRight") turn(step / 3);
      if (e.key === "ArrowLeft") turn(-step / 3);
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
