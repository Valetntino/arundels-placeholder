// Photos that open large, and the before-and-after line. Menu, wordmark and copying the address are in t1.js.
(() => {
  const links = [...document.querySelectorAll("a.zoom")];
  if (links.length && window.HTMLDialogElement) {
    const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const view = document.createElement("dialog");
    view.className = "view";
    view.setAttribute("aria-label", "Photo");
    view.innerHTML = `<div class="view-top"><p class="count" aria-live="polite"></p><button class="closer" type="button">${icon("M12 5v14M5 12h14")}</button><button class="shut" type="button" aria-label="Close photo">${icon("M5 5l14 14M19 5L5 19")}</button></div>
      <div class="stage"><img alt=""><button class="prev" type="button" aria-label="Photo before">${icon("M15 4l-8 8 8 8")}</button><button class="next" type="button" aria-label="Next photo">${icon("M9 4l8 8-8 8")}</button></div>
      <div class="view-foot"><p class="cap"></p><a class="like" href="#contact">Ask Tony about one like this</a></div>`;
    document.body.append(view);
    const $ = (s) => view.querySelector(s), stage = $(".stage"), img = $(".stage img");
    const askAt = document.querySelector("#contact") ? "#contact" : "#project-enquiry";
    $(".like").setAttribute("href", askAt);
    let at = 0, from = null;
    let scale = 1, x = 0, y = 0;
    const place = (slow) => { img.style.transition = slow ? "transform .2s" : "none"; img.style.transform = scale === 1 && !x && !y ? "" : `translate(${x}px,${y}px) scale(${scale})`; const b = $(".closer"), on = scale > 1.02; if (b.ariaPressed !== String(on)) { b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", on ? "See the whole photo" : "Look closer"); b.querySelector("path").setAttribute("d", on ? "M5 12h14" : "M12 5v14M5 12h14"); } };
    const finer = () => { if (scale > 1.3 && img.sizes === "100vw") img.sizes = "250vw"; };      // looking closer: fetch the larger photo
    const reset = (slow) => { scale = 1; x = y = 0; place(slow); };
    // The plus fills the screen with the photo: a wide one on an upright phone is otherwise no larger than on the page.
    function closer() { if (scale > 1.02) { reset(true); return; } const f = Math.max(stage.clientWidth / img.offsetWidth, stage.clientHeight / img.offsetHeight); scale = f > 1.25 ? Math.min(4, f) : 2; x = y = 0; finer(); place(true); }

    function show(n) {
      at = (n + links.length) % links.length;
      const a = links[at], small = a.querySelector("img"), cap = a.parentElement.querySelector("figcaption");
      reset();
      img.removeAttribute("srcset");
      img.width = a.dataset.w; img.height = a.dataset.h;
      img.src = small.currentSrc || small.src;          // what is already on the page, at once
      img.srcset = `${small.srcset}, ${a.href} ${a.dataset.w}w`; img.sizes = "100vw";   // then the sharp one
      img.alt = small.alt;
      $(".count").textContent = `${at + 1} of ${links.length}`;
      $(".cap").innerHTML = cap ? cap.innerHTML : "";
      $(".cap").querySelectorAll("a").forEach((l) => l.remove());   // links stay on the page; here the photo is the thing
    }
    // Each open photo is a step in the browser's history, so the phone's Back closes it, and Back from asking returns to it.
    const step = () => ({ photo: true, n: at, f: links.indexOf(from), y: scrollY });
    function open(n) {
      from = links[n]; show(n); view.showModal();
      $(".shut").focus({ focusVisible: false });
      history.scrollRestoration = "manual";   // coming back must not move the page
      history.pushState(step(), "");
    }
    function again(s) {
      from = links[s.f] || links[s.n];
      if (view.open) { show(s.n); return; }
      scrollTo({ top: s.y, behavior: "instant" });
      show(s.n); view.showModal(); $(".shut").focus({ focusVisible: false });
    }
    function shut() { if (history.state && history.state.photo) history.back(); else closed(); }
    function closed() {
      if (!view.open) return;
      view.close();
      setTimeout(() => { history.scrollRestoration = "auto"; }, 200);
      const back = links[at] || from;
      if (back) {
        for (let fold = back.closest("details:not([open])"); fold; fold = fold.parentElement.closest("details:not([open])")) {
          fold.open = true;
        }
        back.focus({ preventScroll: true });
        const r = back.getBoundingClientRect();
        if (back !== from || r.bottom < 110 || r.top > innerHeight - 40) {
          back.scrollIntoView({ block: "center", behavior: "instant" });
        }
      }
    }

    // "One like this": the photo comes along, on the page, in the WhatsApp message and in the email.
    const asking = document.querySelector(askAt), ways = asking && asking.querySelector(".ways");
    function mention(n) {
      const a = links[n], small = a && a.querySelector("img"); if (!a || !ways) return;
      const home = document.querySelector('link[rel="canonical"]'), line = `I'm asking about one like this on your website: ${small.alt.replace(/[.\s]*$/, "")}. ${new URL(a.getAttribute("href"), home ? home.href : location.href)}`;
      let box = ways.querySelector(".like-this");
      if (!box) { box = document.createElement("p"); box.className = "like-this"; box.innerHTML = '<img alt=""><span>You’re asking about one like this.</span>'; ways.prepend(box); }
      const pic = box.querySelector("img"); pic.src = small.currentSrc || small.src; pic.alt = small.alt;
      asking.querySelectorAll('a[href*="wa.me/"], a[href^="mailto:"]').forEach((b) => {
        const was = b.dataset.was || (b.dataset.was = b.getAttribute("href"));
        b.setAttribute("href", was.replace(/(text|body)=([^&]*)/, (all, k, t) => {
          t = decodeURIComponent(t);
          if (k === "body") return `body=${encodeURIComponent(`${line}\r\n${t}`)}`;
          const hi = (t.match(/^Hi Tony, /) || [""])[0]; t = t.slice(hi.length);        // the photo first: many of these messages end in the middle of a sentence, for the town
          return `text=${encodeURIComponent(`${hi}${line}\n${t[0].toUpperCase()}${t.slice(1)}`)}`;
        }));
      });
    }
    function ask() {
      history.replaceState(step(), "");
      view.close(); mention(at);
      history.pushState({ ask: at }, "", askAt); history.scrollRestoration = "auto";
      asking.scrollIntoView(); (asking.querySelector("a.btn") || asking).focus({ preventScroll: true, focusVisible: false });
    }
    links.forEach((a, n) => a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); open(n); }));
    function restoreEnquiry() {
      if (!ways) return;
      ways.querySelector(".like-this")?.remove();
      asking.querySelectorAll("a[data-was]").forEach((link) => link.setAttribute("href", link.dataset.was));
    }
    function restoreStep(state) {
      const s = state || {};
      if ("ask" in s) mention(s.ask); else restoreEnquiry();
      if (s.photo) again(s); else closed();
    }
    addEventListener("popstate", (e) => restoreStep(e.state));
    restoreStep(history.state);        // the page was loaded again, or come back to
    view.addEventListener("cancel", (e) => { e.preventDefault(); shut(); });
    $(".shut").addEventListener("click", shut);
    $(".prev").addEventListener("click", () => show(at - 1));
    $(".next").addEventListener("click", () => show(at + 1));
    $(".like").addEventListener("click", (e) => { e.preventDefault(); ask(); });
    $(".closer").addEventListener("click", closer);
    if (links.length < 2) view.querySelectorAll(".prev, .next, .count").forEach((b) => { b.hidden = true; });
    view.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(at + 1); else if (e.key === "ArrowLeft") show(at - 1); else return;
      e.preventDefault();
    });

    // One finger: next, before, or down to close. Two fingers: closer. Twice on the same spot: closer and back.
    const touch = new Map(); let start = null, moved = false, last = 0;
    const mid = () => { const p = [...touch.values()]; return p.length < 2 ? { ...p[0], d: 0 } : { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) }; };
    const begin = () => { const m = mid(); start = { ...m, scale, ox: x, oy: y }; };
    const keep = () => { const w = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2), h = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2); x = Math.min(w, Math.max(-w, x)); y = Math.min(h, Math.max(-h, y)); };
    const zoomAt = (px, py, to) => { const r = stage.getBoundingClientRect(), cx = px - r.left - r.width / 2, cy = py - r.top - r.height / 2; x = cx - (cx - x) * to / scale; y = cy - (cy - y) * to / scale; scale = to; keep(); finer(); };
    stage.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; stage.setPointerCapture(e.pointerId); touch.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touch.size === 1) moved = false; begin(); });
    stage.addEventListener("pointermove", (e) => {
      if (!touch.has(e.pointerId)) return;
      touch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const m = mid();
      if (Math.hypot(m.x - start.x, m.y - start.y) > 8 || touch.size > 1) moved = true;
      if (touch.size > 1) { const r = stage.getBoundingClientRect(), cx = start.x - r.left - r.width / 2, cy = start.y - r.top - r.height / 2; scale = Math.min(5, Math.max(1, start.scale * m.d / start.d)); x = m.x - start.x + cx - (cx - start.ox) * scale / start.scale; y = m.y - start.y + cy - (cy - start.oy) * scale / start.scale; keep(); finer(); }
      else if (scale > 1) { x = start.ox + m.x - start.x; y = start.oy + m.y - start.y; keep(); }
      else { x = m.x - start.x; y = Math.max(0, m.y - start.y); if (Math.abs(x) > y) y = 0; else x = 0; }
      place();
    });
    const lift = (e) => {
      if (!touch.has(e.pointerId)) return;
      const several = touch.size > 1; touch.delete(e.pointerId);
      if (touch.size) { begin(); return; }
      if (several || e.type === "pointercancel") { if (scale === 1) reset(true); return; }
      if (scale === 1 && moved) {
        if (y > 90) shut(); else if (x < -45 && links.length > 1) show(at + 1); else if (x > 45 && links.length > 1) show(at - 1); else reset(true);
      } else if (!moved) {
        if (e.timeStamp - last < 320) { if (scale > 1) reset(true); else { zoomAt(e.clientX, e.clientY, 2.5); place(true); } last = 0; }
        else { last = e.timeStamp; if (e.pointerType === "mouse" && e.target === stage) shut(); }
      }
    };
    // The browser must not make a flick of its own out of this: it would swallow the next tap, on the cross for one.
    stage.addEventListener("touchstart", (e) => { if (!e.target.closest("button")) e.preventDefault(); }, { passive: false });
    stage.addEventListener("pointerup", lift);
    stage.addEventListener("pointercancel", lift);
    stage.addEventListener("wheel", (e) => { e.preventDefault(); const to = Math.min(5, Math.max(1, scale * Math.exp(-e.deltaY / 400))); if (to === 1) reset(); else { zoomAt(e.clientX, e.clientY, to); place(); } }, { passive: false });
    addEventListener("resize", () => reset());
  }

  // Before and after: a finger or the mouse slides the line from anywhere on the picture, the arrow keys move it too; a press opens that photo.
  document.querySelectorAll(".ba").forEach((box) => {
    const line = document.createElement("input");
    line.type = "range"; line.min = 0; line.max = 100; line.value = 80; line.step = 1;
    line.setAttribute("aria-label", "Compare before and after");
    const bar = document.createElement("span"); bar.className = "bar"; bar.setAttribute("aria-hidden", "true");
    const say = () => { box.style.setProperty("--at", `${line.value}%`); line.setAttribute("aria-valuetext", `${line.value}% before`); };
    line.addEventListener("input", say);
    let down = null, slid = false;
    box.addEventListener("pointerdown", (e) => { slid = false; if (!e.button && e.isPrimary) down = e.clientX; });
    box.addEventListener("pointermove", (e) => {
      if (down === null || !e.isPrimary || (!slid && Math.abs(e.clientX - down) < 6)) return;
      if (!slid) { slid = true; box.setPointerCapture(e.pointerId); }
      const r = box.getBoundingClientRect(); line.value = (e.clientX - r.left) / r.width * 100; say();
    });
    for (const t of ["pointerup", "pointercancel"]) box.addEventListener(t, () => { down = null; });
    box.addEventListener("click", (e) => { if (slid) { e.preventDefault(); e.stopPropagation(); slid = false; } }, true);
    box.addEventListener("touchmove", (e) => { if (slid && e.cancelable) e.preventDefault(); }, { passive: false });    // or its flick swallows the next press
    box.addEventListener("dragstart", (e) => e.preventDefault());
    box.append(line, bar); box.classList.add("on"); say();
  });

  // "What we do" in the header folds away again: a press elsewhere, Escape, or moving on with the keyboard.
  for (const what of document.querySelectorAll(".what, .reach")) {
    document.addEventListener("click", (e) => { if (!what.contains(e.target)) what.open = false; });
    what.addEventListener("focusout", (e) => { if (e.relatedTarget && !what.contains(e.relatedTarget)) what.open = false; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && what.open) { what.open = false; what.querySelector("summary").focus(); } });
  }
})();

// A link to one town (areas-covered.php/#arundel) opens that town's row.
(() => {
  const open = () => {
    const row = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (row && row.matches("details:not([open])")) { row.open = true; row.scrollIntoView(); }
  };
  addEventListener("hashchange", open); open();
})();
