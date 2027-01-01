(() => {
  if (new URL(location.href).searchParams.get("from") !== "letter") return;

  function draft(href) {
    const url = new URL(href, location.href);
    if (url.hostname === "wa.me" && url.searchParams.has("text")) {
      const greeting = "Hi Tony, ";
      const message = url.searchParams.get("text");
      const detail = message.startsWith(greeting) ? message.slice(greeting.length) : message;
      return href.replace(/([?&]text=)[^&]*/, (_, field) =>
        field + encodeURIComponent(greeting + "I've had your letter. " + detail));
    } else if (url.protocol === "mailto:" && url.searchParams.has("subject")) {
      return href.replace(/([?&]subject=)[^&]*/, (_, field) =>
        field + encodeURIComponent("Your letter: " + url.searchParams.get("subject")));
    }
    return href;
  }

  for (const link of document.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href");
    const url = new URL(href, location.href);
    const channel = url.protocol === "tel:" ? "call" :
      url.protocol === "mailto:" ? "email" : url.hostname === "wa.me" ? "whatsapp" : "";
    if (channel && link.hasAttribute("data-goatcounter-click")) {
      link.dataset.goatcounterClick = "letter-" + channel;
      link.setAttribute("href", draft(href));
    } else if (link.closest("main") && !href.startsWith("#") && url.origin === location.origin &&
               /^\/(?:$|.*(?:\.html|\.php\/))$/.test(url.pathname) &&
               !/^\/(?:privacy|letter|loft)\.html$/.test(url.pathname)) {
      url.searchParams.set("from", "letter");
      link.setAttribute("href", url.pathname + url.search + url.hash);
    }
  }
})();
