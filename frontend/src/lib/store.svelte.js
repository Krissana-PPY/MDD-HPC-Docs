// Shared state: the menu and the addresses come from the backend once; the theme is kept in localStorage.
export const site = $state({ nav: [], cfg: null, ready: false, failed: false });
export const ui = $state({ drawer: false, search: false, theme: "light" });

export async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw Object.assign(new Error(String(r.status)), { status: r.status });
  return r.json();
}

export async function loadSite(lang) {
  try {
    const [nav, cfg] = await Promise.all([getJson("/api/nav?lang=" + lang), getJson("/api/config")]);
    site.nav = nav;
    site.cfg = cfg;
    site.ready = true;
    site.failed = false;
  } catch {
    site.failed = true;
  }
}

export function initTheme() {
  ui.theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function toggleTheme() {
  ui.theme = ui.theme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", ui.theme);
  try {
    localStorage.setItem("kku.docs.theme", ui.theme);
  } catch {
    /* storage blocked: the choice lasts until the page is closed */
  }
}
