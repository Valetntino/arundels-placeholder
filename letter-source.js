(() => {
  // Where somebody came from: one line for each piece that is out. Names: what_brings/ROWS.md
  const marks = {
    "letter": ["I've had your letter. ", "Your letter: "],
    "worthing-community": ["I saw your post in Worthing Community. ", "Your post in Worthing Community: "],
    "howdens": ["I picked up your card at Howdens. ", "Your card at Howdens: "],
    "goring": ["I saw you in All About Goring. ", "All About Goring: "],
    "worthing-info": ["I saw your post in Worthing Public Information. ", "Your post in Worthing Public Information: "],
    "worthing-carport": ["I saw your car port post in Worthing Community. ", "Your car port post in Worthing Community: "],
    "lancing": ["I saw your post in the Lancing and Sompting group. ", "Your post in Lancing and Sompting: "],
    "worthing-loft": ["I saw your loft post in Worthing Community. ", "Your loft post in Worthing Community: "],
    "worthing-answer": ["I saw your answer in Worthing Community. ", "Your answer in Worthing Community: "],
    "google-advert": ["I saw your advert on Google. ", "Your advert on Google: "],
    "facebook-advert": ["I saw your advert on Facebook. ", "Your advert on Facebook: "],
  };
  const here = new URL(location.href);
  const from = here.searchParams.get("from");
  if (!from) return;
  if (!Object.hasOwn(marks, from)) {
    here.searchParams.delete("from");
    history.replaceState(history.state, "", here.pathname + here.search + here.hash);
    return;
  }

  function draft(href) {
    const url = new URL(href, location.href);
    if (url.hostname === "wa.me" && url.searchParams.has("text")) {
      const greeting = "Hi Tony, ";
      const message = url.searchParams.get("text");
      const detail = message.startsWith(greeting) ? message.slice(greeting.length) : message;
      return href.replace(/([?&]text=)[^&]*/, (_, field) =>
        field + encodeURIComponent(greeting + marks[from][0] + detail.charAt(0).toUpperCase() + detail.slice(1)));
    } else if (url.protocol === "mailto:" && url.searchParams.has("subject")) {
      return href.replace(/([?&]subject=)[^&]*/, (_, field) =>
        field + encodeURIComponent(marks[from][1] + url.searchParams.get("subject")));
    }
    return href;
  }

  for (const link of document.querySelectorAll("a[href]")) {
    const href = link.getAttribute("href");
    const url = new URL(href, location.href);
    const channel = url.protocol === "tel:" ? "call" :
      url.protocol === "mailto:" && url.pathname ? "email" : url.hostname === "wa.me" && url.pathname !== "/" ? "whatsapp" : "";
    if (channel && link.hasAttribute("data-goatcounter-click")) {
      link.dataset.goatcounterClick = from + "-" + channel;
      link.setAttribute("href", draft(href));
    } else if (!href.startsWith("#") && url.origin === location.origin &&
               /^\/(?:$|.*(?:\.html|\.php\/))$/.test(url.pathname) &&
               !/^\/(?:privacy|letter|loft|community|howdens|goring)\.html$/.test(url.pathname)) {
      url.searchParams.set("from", from);
      link.setAttribute("href", url.pathname + url.search + url.hash);
    }
  }
})();
