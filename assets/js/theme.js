(function () {
  "use strict";

  var storageKey = "toolnova-theme";
  if (!document.querySelector('script[src="/assets/js/header.js"]')) {
    var headerScript = document.createElement("script");
    headerScript.src = "/assets/js/header.js";
    headerScript.async = false;
    document.head.appendChild(headerScript);
  }
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem(storageKey); } catch (_) {}
  var initial = saved === "light" || saved === "dark"
    ? saved
    : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var button = document.getElementById("theme-toggle");
    if (button) {
      button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      button.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      button.textContent = theme === "dark" ? "☀ Light mode" : "☾ Dark mode";
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#111827" : "#ffffff");
  }

  applyTheme(initial);

  function mountToggle() {
    var header = document.querySelector(".site-header");
    if (!header || document.getElementById("theme-toggle")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.id = "theme-toggle";
    button.className = "theme-toggle";
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try { localStorage.setItem(storageKey, next); } catch (_) {}
      applyTheme(next);
    });
    var actions = header.querySelector(".header-actions");
    if (actions) actions.appendChild(button);
    else header.appendChild(button);
    applyTheme(root.getAttribute("data-theme") || initial);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountToggle, { once: true });
  } else {
    mountToggle();
  }

  if (window.matchMedia) {
    var preference = window.matchMedia("(prefers-color-scheme: dark)");
    preference.addEventListener("change", function (event) {
      var choice = null;
      try { choice = localStorage.getItem(storageKey); } catch (_) {}
      if (!choice) applyTheme(event.matches ? "dark" : "light");
    });
  }
})();
