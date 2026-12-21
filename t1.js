const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#site-menu");

function setMenuOpen(open) {
  menu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
}

menuButton.addEventListener("click", () => setMenuOpen(menu.hidden));
matchMedia("(min-width: 900px)").addEventListener("change", (event) => {
  if (event.matches && !menu.hidden) setMenuOpen(false);
});
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
    menuButton.focus();
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menu.hidden) {
    setMenuOpen(false);
    menuButton.focus();
  }
});

const brandName = document.querySelector(".brand-name");
const brandTrade = document.querySelector(".brand-trade");
function fitWordmark() {
  brandTrade.style.removeProperty("letter-spacing");
  const spacing = parseFloat(getComputedStyle(brandTrade).letterSpacing);
  const difference = brandName.getBoundingClientRect().width - brandTrade.getBoundingClientRect().width;
  brandTrade.style.letterSpacing = `${spacing + difference / brandTrade.textContent.length}px`;
}
document.fonts.ready.then(fitWordmark);
matchMedia("(min-width: 900px)").addEventListener("change", fitWordmark);

const copyButton = document.querySelector(".copy-email");
if (copyButton) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    const status = document.querySelector(".copy-status");
    const address = document.querySelector("#email-address");
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = "Email address copied.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Select and copy the email address above.";
    }
  });
}

const masthead = document.querySelector(".masthead");
function updateHeaderEdge() {
  masthead.classList.toggle("is-scrolled", window.scrollY > 0);
}
window.addEventListener("scroll", updateHeaderEdge, { passive: true });
window.addEventListener("pageshow", updateHeaderEdge);
updateHeaderEdge();
