// Full-screen photo viewer for any .gallery: click a photo to open it, then use the
// arrow keys to move, and Escape, the × or a click anywhere to close.
(function () {
  const links = [...document.querySelectorAll(".gallery a")];
  if (!links.length) return;
  const viewer = document.createElement("div");
  viewer.className = "viewer"; viewer.hidden = true;
  viewer.setAttribute("role", "dialog"); viewer.setAttribute("aria-modal", "true"); viewer.setAttribute("aria-label", "Photo");
  viewer.innerHTML = '<button class="viewer-close" type="button" aria-label="Close photo">&times;</button><img alt="">';
  document.body.append(viewer);
  const big = viewer.querySelector("img"), closeBtn = viewer.querySelector("button");
  let at = 0;
  function show(i) {
    at = (i + links.length) % links.length;
    big.src = links[at].href; big.alt = links[at].querySelector("img").alt;
  }
  function close() { viewer.hidden = true; document.body.style.overflow = ""; links[at].focus(); }
  links.forEach((a, i) => a.addEventListener("click", e => {
    e.preventDefault(); show(i);
    viewer.hidden = false; document.body.style.overflow = "hidden"; closeBtn.focus();
  }));
  viewer.addEventListener("click", close);
  document.addEventListener("keydown", e => {
    if (viewer.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(at + 1);
    if (e.key === "ArrowLeft") show(at - 1);
  });
})();
