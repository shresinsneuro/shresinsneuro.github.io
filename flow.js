// Fits each flowchart to the page. On a phone it stays big enough to read: the main
// path sits in the middle and you swipe sideways to see the branches.
(function () {
  const ART = 1280, MIN = 0.72;
  document.querySelectorAll(".flow").forEach(box => {
    const art = box.querySelector(".flow-art");
    let last = 0;
    function fit() {
      const w = box.clientWidth;
      if (!w || w === last) return;
      last = w;
      art.style.zoom = Math.max(MIN, Math.min(1, w / ART));
      box.scrollLeft = (box.scrollWidth - w) / 2;
    }
    new ResizeObserver(fit).observe(box);
    fit();
  });
})();
