(function () {
  "use strict";
  var search = document.getElementById("blog-search");
  var grid = document.getElementById("blog-grid");
  if (!search || !grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".blog-card"));
  var links = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var count = document.getElementById("blog-results-count");
  var empty = document.getElementById("blog-empty");
  var active = "all";
  function apply() {
    var query = search.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var matchesCategory = active === "all" || card.getAttribute("data-category") === active;
      var matchesQuery = !query || card.textContent.toLowerCase().indexOf(query) !== -1;
      var show = matchesCategory && matchesQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (count) count.textContent = visible + (visible === 1 ? " guide" : " guides");
    if (empty) empty.hidden = visible !== 0;
  }
  links.forEach(function (link) {
    link.addEventListener("click", function (event) {
      if (!link.hasAttribute("data-filter")) return;
      event.preventDefault();
      active = link.getAttribute("data-filter") || "all";
      links.forEach(function (item) { item.classList.toggle("active", item === link); });
      apply();
    });
  });
  search.addEventListener("input", apply);
})();