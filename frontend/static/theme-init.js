// Runs before the first paint: the stored theme (else the system's), so a dark page never flashes light.
(function () {
  try {
    var s = localStorage.getItem("kku.docs.theme");
    var mode = s === "dark" || s === "light" ? s : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", mode);
  } catch (e) {
    /* storage blocked: the light theme applies */
  }
})();
