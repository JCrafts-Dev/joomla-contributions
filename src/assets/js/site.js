// Site script, loaded blocking in <head> so the saved colour mode applies before the page paints.
(() => {
  const root = document.documentElement;
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  };
  const store = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  };

  // Start page: go to the saved language, else to the browser language (default English).
  if (root.hasAttribute("data-redirect")) {
    let lang = read("jc-lang");
    if (lang !== "de" && lang !== "en") {
      lang = (navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";
    }
    location.replace(`/${lang}/`);
    return;
  }

  const mode = read("jc-theme");
  if (mode) root.dataset.theme = mode;
  store("jc-lang", root.lang);

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("theme");
    const isDark = () =>
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    const sync = () => toggle.setAttribute("aria-pressed", String(isDark()));

    sync();
    toggle.addEventListener("click", () => {
      root.dataset.theme = isDark() ? "light" : "dark";
      store("jc-theme", root.dataset.theme);
      sync();
    });
    document
      .querySelectorAll("a[data-lang]")
      .forEach((a) => a.addEventListener("click", () => store("jc-lang", a.dataset.lang)));
  });
})();
