(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  if (!header || header.dataset.unifiedHeader === "true") return;

  var items = [
    { label: "Home", href: "/", key: "home" },
    { label: "Calculators", href: "/calculators/", key: "calculators" },
    { label: "Text Tools", href: "/text-tools/", key: "text-tools" },
    { label: "Image Tools", href: "/image-tools/", key: "image-tools" },
    { label: "PDF Tools", href: "/pdf-tools/", key: "pdf-tools" },
    { label: "Blog", href: "/blog/", key: "blog" },
    { label: "Developer", href: "/developer-tools/", key: "developer-tools" },
    { label: "Everyday", href: "/everyday-tools/", key: "everyday-tools" },
    { label: "WhatsApp CRM", href: "/whatsapp-crm/", key: "whatsapp-crm" }
  ];

  var path = window.location.pathname.replace(/index\.html$/, "").replace(/\/$/, "") || "/";
  var active = path === "/" ? "home" : path.split("/")[1];

  header.dataset.unifiedHeader = "true";
  header.innerHTML =
    '<a class="brand" href="/" aria-label="ToolNova home"><span class="brand-mark">T</span><span>ToolNova</span></a>' +
    '<button class="mobile-nav-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" aria-label="Open navigation"><span></span><span></span><span></span></button>' +
    '<nav id="primary-navigation" class="primary-navigation" aria-label="Main navigation">' +
      items.map(function (item) {
        var current = item.key === active || (item.key !== "home" && path.indexOf(item.href.replace(/\/$/, "") + "/") === 0);
        return '<a href="' + item.href + '"' + (current ? ' class="active" aria-current="page"' : "") + '>' + item.label + '</a>';
      }).join("") +
      '<a href="/about/"' + (active === "about" ? ' class="nav-secondary active" aria-current="page"' : ' class="nav-secondary"') + '>About</a>' +
      '<a href="/contact/"' + (active === "contact" ? ' class="nav-secondary active" aria-current="page"' : ' class="nav-secondary"') + ' >Contact</a>' +
    '</nav><div class="header-actions"></div>';

  var toggle = header.querySelector(".mobile-nav-toggle");
  var nav = header.querySelector(".primary-navigation");
  toggle.addEventListener("click", function () {
    var expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
    toggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    nav.classList.toggle("is-open", !expanded);
    header.classList.toggle("menu-open", !expanded);
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("is-open");
      header.classList.remove("menu-open");
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("is-open");
      header.classList.remove("menu-open");
    }
  });
})();