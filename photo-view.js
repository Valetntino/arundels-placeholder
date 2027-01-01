// Photos that open large on a tap. A link round a photo, class "zoom", goes to the large file, so it works without this too.
(() => {
  const links = [...document.querySelectorAll("a.zoom")];
  if (!links.length || !window.HTMLDialogElement) return;
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const view = document.createElement("dialog");
  view.className = "photo-view";
  view.setAttribute("aria-label", "Photo");
  view.innerHTML = `<div class="pv-top"><p aria-live="polite"></p><button type="button" class="pv-shut" aria-label="Close photo">${icon("M5 5l14 14M19 5L5 19")}</button></div>
    <div class="pv-stage"><button type="button" class="pv-prev" aria-label="Photo before">${icon("M15 4l-8 8 8 8")}</button><img alt=""><button type="button" class="pv-next" aria-label="Next photo">${icon("M9 4l8 8-8 8")}</button></div>
    <p class="pv-cap"></p>`;
  document.body.append(view);
  const $ = (s) => view.querySelector(s), img = $("img");
  let at = 0;
  function show(n) {
    at = (n + links.length) % links.length;
    const a = links[at], small = a.querySelector("img"), cap = a.parentElement.querySelector("figcaption");
    img.removeAttribute("srcset");
    img.width = a.dataset.w; img.height = a.dataset.h;
    img.src = small.currentSrc || small.src;       // what is on the page already, at once; then the sharp one
    img.srcset = small.srcset; img.sizes = "100vw"; img.alt = small.alt;
    $(".pv-top p").textContent = `${at + 1} of ${links.length}`;
    const words = cap ? cap.cloneNode(true) : document.createElement("span");
    words.querySelectorAll("a").forEach((l) => l.remove());
    $(".pv-cap").replaceChildren(...words.childNodes);
  }
  function open(n) { show(n); view.showModal(); $(".pv-shut").focus({ focusVisible: false }); history.pushState({ photo: true }, ""); }
  function closed() {
    if (!view.open) return;
    view.close();
    const r = links[at].getBoundingClientRect();
    if (r.bottom < 90 || r.top > innerHeight - 40) links[at].scrollIntoView({ block: "center", behavior: "instant" });
    links[at].focus({ preventScroll: true, focusVisible: false });
  }
  const shut = () => { if (history.state && history.state.photo) history.back(); else closed(); };   // the phone's Back closes it too
  addEventListener("popstate", closed);
  links.forEach((a, n) => a.addEventListener("click", (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(n); }));
  $(".pv-shut").addEventListener("click", shut);
  $(".pv-prev").addEventListener("click", () => show(at - 1));
  $(".pv-next").addEventListener("click", () => show(at + 1));
  view.addEventListener("cancel", (e) => { e.preventDefault(); shut(); });
  view.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
  let x = null, y = 0;
  const stage = $(".pv-stage");
  stage.addEventListener("touchstart", (e) => { x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (x === null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; x = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) show(at + (dx < 0 ? 1 : -1));
  }, { passive: true });
  stage.addEventListener("click", (e) => { if (e.target === stage) shut(); });
})();
