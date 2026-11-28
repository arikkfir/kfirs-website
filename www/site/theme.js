// Remembers the theme a visitor picks in the header (system, light or dark) and restores it on every page. The
// stylesheet switches on the picked radio button alone, so the selector works without this script; the script adds
// the memory, and sets the theme before the page paints so a saved choice never flashes the other one.
(function () {
  "use strict";
  var root = document.documentElement;
  var themeName = null;
  try {
    themeName = localStorage.getItem("theme");
  } catch (storageErr) {
    // Storage is blocked (private mode, a strict browser): the selector still works for this page view.
  }
  if (themeName === "light" || themeName === "dark") {
    root.dataset.theme = themeName;
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll('input[name="theme"]').forEach(function (input) {
      input.checked = input.value === (root.dataset.theme || "system");
      input.addEventListener("change", function () {
        if (input.value === "system") {
          delete root.dataset.theme;
        } else {
          root.dataset.theme = input.value;
        }
        try {
          localStorage.setItem("theme", input.value);
        } catch (storageErr) {
          // As above: the choice holds until the page is left.
        }
      });
    });
  });
})();
