// Compatibility shim for legacy HTML references to /toolnova/assets/js/adsense.js.
// The custom domain hosts ToolNova at the root path.
(function () {
  var s = document.createElement("script");
  s.src = "/assets/js/adsense.js";
  s.defer = true;
  document.head.appendChild(s);
})();