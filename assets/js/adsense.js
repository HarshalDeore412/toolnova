(function () {
  "use strict";

  // Load the shared theme controller once on every page.
  // This script is included with defer, so the DOM is ready when theme.js mounts its toggle.
  if (!document.querySelector('script[src*="/assets/js/theme.js"]')) {
    var themeScript = document.createElement("script");
    themeScript.src = "/toolnova/assets/js/theme.js";
    // Preserve deterministic execution for dynamically inserted scripts.
    themeScript.async = false;
    document.head.appendChild(themeScript);
  }

  // Keep the AdSense publisher ID in this one shared file.
  // Respect a script already present in the page and avoid loading it twice.
  var existingAdScript = document.querySelector(
    'script[src*="pagead.googlesyndication.com/pagead/js/adsbygoogle.js"],' +
    'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );

  if (!existingAdScript) {
    var publisherId = "ca-pub-6654729011337755";
    var adScript = document.createElement("script");
    adScript.async = true;
    adScript.crossOrigin = "anonymous";
    adScript.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      publisherId;
    document.head.appendChild(adScript);
  }
})();
