(function () {
  "use strict";
  // Shared site functionality only; advertising is loaded separately.
  if (!document.querySelector('script[src="/assets/js/theme.js"]')) {
    var themeScript = document.createElement("script");
    themeScript.src = "/assets/js/theme.js";
    themeScript.async = false;
    document.head.appendChild(themeScript);
  }
})();
