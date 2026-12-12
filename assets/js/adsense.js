(function () {
  "use strict";

  // The custom domain serves the site from "/", not "/toolnova/".
  // Load the shared theme controller and AdSense loader from the domain root.
  if (!document.querySelector('script[src="/assets/js/theme.js"]')) {
    var themeScript = document.createElement("script");
    themeScript.src = "/assets/js/theme.js";
    themeScript.async = false;
    document.head.appendChild(themeScript);
  }

  var existingAdScript = document.querySelector(
    'script[src*="pagead.googlesyndication.com/pagead/js/adsbygoogle.js"],' +
    'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (!existingAdScript) {
    var adScript = document.createElement("script");
    adScript.async = true;
    adScript.crossOrigin = "anonymous";
    adScript.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6654729011337755";
    document.head.appendChild(adScript);
  }
})();