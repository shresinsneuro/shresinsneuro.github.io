// The turning ring of photos on Photography. The photos are the links inside #ring.
// Click one: the ring stops and the photo opens. Close it (×, Escape or a click) and the ring turns again.
(function () {
  const SPEED = 5;       // degrees per second
  const FULL = 56;       // repeat the photos until there are at least this many cards
  const REACH = 28;      // px: a click this close to a thin, edge-on card still counts

  const ring = document.getElementById("ring"), stage = ring.parentElement;
  const photos = [...ring.querySelectorAll("a")];
  if (!photos.length) return;

  // copies fill the ring; only the first set is reachable by keyboard and screen reader
  for (let k = Math.ceil(FULL / photos.length); k > 1; k--) {
    photos.forEach(a => {
      const copy = a.cloneNode(true);
      copy.tabIndex = -1; copy.setAttribute("aria-hidden", "true");
      ring.append(copy);
    });
  }
  const cards = [...ring.children], step = 360 / cards.length;
  cards.forEach((c, i) => { c.style.setProperty("--a", i * step + "deg"); c.draggable = false; });

  // the ring shows small copies made here: full-size photos would shimmer as they turn, and use a lot of memory
  photos.forEach(async (a, p) => {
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
      for (let i = p; i < cards.length; i += photos.length) {
        const small = cards[i].querySelector("img");
        small.src = src; small.style.objectFit = "fill";
      }
    } catch (e) { /* keep the original */ }
  });

  /* ---------- turning ---------- */
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let angle = 0, speed = 0, last = 0, open = -1;

  function place() {
    ring.style.setProperty("--turn", angle + "deg");
    // the left half of the ring shows the backs of the cards: flip those so no photo reads mirrored
    cards.forEach((c, i) => c.classList.toggle("back", Math.cos((angle + i * step) * Math.PI / 180) < 0));
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (open < 0 && !still.matches) {
      speed += (SPEED - speed) * Math.min(1, dt * 2.5);   // ease back up to speed after a stop
      angle = (angle + speed * dt) % 360;
      place();
    }
    requestAnimationFrame(frame);
  }
  place(); requestAnimationFrame(frame);

  /* ---------- the opened photo ---------- */
  const viewer = document.createElement("div");
  viewer.className = "viewer"; viewer.hidden = true;
  viewer.setAttribute("role", "dialog"); viewer.setAttribute("aria-modal", "true"); viewer.setAttribute("aria-label", "Photo");
  viewer.innerHTML = '<button class="viewer-close" type="button" aria-label="Close photo">&times;</button><img alt="">';
  document.body.append(viewer);
  const big = viewer.querySelector("img"), closeBtn = viewer.querySelector("button");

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
  async function show(i) {
    open = (i + cards.length) % cards.length; speed = 0;
    const card = cards[open], mine = open;
    big.style.visibility = "hidden";
    big.src = card.href; big.alt = card.querySelector("img").alt;
    viewer.hidden = false; closeBtn.focus({ preventScroll: true });
    try { await big.decode(); } catch (e) { /* a missing file still shows its description */ }
    if (open !== mine) return;
    big.style.visibility = ""; grow(card);
  }
  function close() {
    const card = cards[open % photos.length];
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
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let "open in a new tab" work
    const i = cardAt(e);
    if (i < 0) return;
    e.preventDefault(); show(i);
  });
  viewer.addEventListener("click", close);
  document.addEventListener("keydown", e => {
    if (viewer.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(open + 1);
    if (e.key === "ArrowLeft") show(open - 1);
    if (e.key === "Tab") e.preventDefault();            // the × is the only control while a photo is open
  });
})();
