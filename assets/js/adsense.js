(function () {
  "use strict";

  // Load the shared theme controller independently of the ad script.
  var themeScript = document.createElement("script");
  themeScript.src = "/toolnova/assets/js/theme.js";
  themeScript.defer = true;
  document.head.appendChild(themeScript);

  // Keep the AdSense publisher ID in this one shared file.
  // Existing direct AdSense tags are respected; otherwise load the library once.
  var existingAdScript = document.querySelector('script[src*="pagead.googlesyndication.com/pagead/js/adsbygoogle.js"],script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]');
  if (!existingAdScript) {
    var publisherId = "ca-pub-6654729011337755";
    var script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + publisherId;
    document.head.appendChild(script);
  }
})();
