(function () {
  "use strict";

  // Keep the AdSense publisher ID in this one shared file.
  var publisherId = "ca-pub-6654729011337755";
  var scriptUrl = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + publisherId;

  // Avoid loading Google's AdSense library more than once per page.
  if (document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
    return;
  }

  var script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = scriptUrl;
  document.head.appendChild(script);
})();
