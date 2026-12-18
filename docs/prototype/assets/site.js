// Z&Y prototype: shared header, slide-out nav, footer, motion and small interactions.
(function () {
  const PAGES = [
    ["Home", "index.html", "home"],
    ["Menu", "menu.html", "menu"],
    ["Reservations", "reservations.html", "reservations"],
    ["About", "about.html", "about"],
    ["Gallery", "gallery.html", "gallery"],
    ["Order Online", "order.html", "order"],
    ["Careers", "careers.html", "careers"],
    ["Contact", "contact.html", "contact"],
    ["Press", "press.html", "press"],
    ["Gift Cards", "gift-cards.html", "gift-cards"],
  ];
  const current = document.body.dataset.page;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Drawer
  const drawer = document.createElement("nav");
  drawer.className = "drawer";
  drawer.setAttribute("aria-label", "Main");
  drawer.id = "siteNav";
  drawer.innerHTML =
    PAGES.map(([label, href, key], i) =>
      `<a href="${href}" style="--i:${i}"${key === current ? ' aria-current="page"' : ""}><span>${label}</span></a>`
    ).join("") +
    `<div class="drawer-foot" style="--i:${PAGES.length}">655 Jackson Street<br>(415) 981-8988</div>`;
  document.body.prepend(drawer);
  // Scrim: covers the page while the nav is open, so nothing behind it can be clicked; tapping it closes the nav
  const scrim = document.createElement("div");
  scrim.className = "nav-scrim";
  document.body.prepend(scrim);

  // Scroll progress
  const progress = document.createElement("div");
  progress.className = "progress";
  document.body.prepend(progress);

  // Header
  const shell = document.querySelector(".shell");
  const header = document.createElement("header");
  header.className = "header";
  header.innerHTML = `
    <button class="icon-btn nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="siteNav">
      <span class="nt-ico" aria-hidden="true"><img class="ico-open" src="assets/home/hamburger.svg" alt=""></span>
    </button>
    <a class="logo" href="index.html" aria-label="Z&amp;Y Restaurant home"><img src="assets/home/logo.png" alt="Z &amp; Y Restaurant"></a>
    <a class="header-cta" href="reservations.html"><span class="cta-long">Reservations</span><span class="cta-short">Reserve</span></a>`;
  shell.prepend(header);

  const toggle = header.querySelector("#navToggle");
  // Close button: sits exactly where the menu button is, on top of the red drawer, so the menu opens
  // and closes from the same spot. The hamburger turns into the × as the drawer slides in.
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "nav-close";
  closeBtn.setAttribute("aria-label", "Close menu");
  closeBtn.innerHTML = '<img src="assets/icons/close.svg" alt="">';
  document.body.append(closeBtn);
  const placeClose = () => {
    const r = toggle.getBoundingClientRect();
    closeBtn.style.left = r.left + "px"; closeBtn.style.top = Math.max(r.top, 0) + "px";
    closeBtn.style.width = r.width + "px"; closeBtn.style.height = r.height + "px";
  };
  // While the nav is open, everything else is inert (not clickable or focusable) and the page doesn't scroll
  const setNav = (open) => {
    if (open === document.body.classList.contains("nav-open")) return;
    if (open) { document.body.classList.remove("hdr-hide"); placeClose(); }
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.documentElement.style.overflow = open ? "hidden" : "";
    [...document.body.children].forEach((el) => { if (el !== drawer && el !== scrim && el !== closeBtn && el.tagName !== "SCRIPT") el.inert = open; });
    (open ? closeBtn : toggle).focus();
  };
  toggle.addEventListener("click", () => setNav(true));
  closeBtn.addEventListener("click", () => setNav(false));
  scrim.addEventListener("click", () => setNav(false));
  addEventListener("resize", () => { if (document.body.classList.contains("nav-open")) placeClose(); });
  document.addEventListener("keydown", (e) => {
    if (!document.body.classList.contains("nav-open")) return;
    if (e.key === "Escape") setNav(false);
    if (e.key === "Tab") { // keep focus on the close button and the nav links
      const f = [closeBtn, ...drawer.querySelectorAll("a[href]")], i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  // Footer
  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `
    <div class="footer-cols">
      <div class="footer-brand">
        <div class="name">Z&amp;Y<br>Restaurant</div>
        <img class="awards" src="assets/home/awards.png" alt="Awards: Michelin Bib Gourmand, Thrillist, Lonely Planet, SF Standard, OpenTable, SF Chronicle Top 100, The Infatuation, Yelp">
      </div>
      <nav class="footer-nav" aria-label="Footer">${PAGES.map(([l, h]) => `<a href="${h}">${l}</a>`).join("")}</nav>
      <form class="footer-signup" data-toast="Design concept: sign-up isn’t connected">
        <div class="title">Stay informed</div>
        <input type="text" placeholder="First Name" aria-label="First Name">
        <input type="text" placeholder="Last Name" aria-label="Last Name">
        <input type="email" placeholder="Email address" aria-label="Email address">
        <button type="submit">Sign Up</button>
      </form>
      <div class="footer-info">
        <div class="footer-hours">
          <div class="title">Opening Hours</div>
          <div class="lines">Mon: 11:30am to 3pm | 4:30 to 9pm<br>Tue: Closed<br>Wed: 11:30am to 3pm | 4:30 to 9pm<br>Thu: 11:30am to 3pm | 4:30 to 9pm<br>Fri: 11:30am to 3pm | 4:30 to 9pm<br>Sat: 11:30am to 3pm | 4:30 to 9pm<br>Sun: 11:30am to 3pm | 4:30 to 9pm</div>
        </div>
        <div class="footer-parking">
          <div class="title">Parking</div>
          <ul>
            <li><b>Portsmouth Square Garage</b><span>733 Kearny Street</span><em>2 min walk</em></li>
            <li><b>North Beach Garage</b><span>735 Vallejo Street</span><em>6 min walk</em></li>
            <li><b>Vallejo Street Garage</b><span>766 Vallejo Street</span><em>6 min walk</em></li>
          </ul>
          <p>Street parking on Jackson Street is metered and limited.</p>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="socials">
        ${[1, 2, 3, 4, 5].map((n) => `<a href="#" data-toast="Opens social profile"><img src="assets/home/social${n}.svg" alt=""></a>`).join("")}
      </div>
      <div class="footer-legal">
        <p>655 Jackson Street, San Francisco, CA 94133 | (415) 981-8988</p>
        <p class="faint">Privacy And Cookie Policy | <a href="credits.html">Photo credits</a> | Z &amp; Y Restaurant © 2026 · All rights reserved</p>
      </div>
    </div>`;
  shell.append(footer);

  // Phone: quick-action bar fixed to the bottom of the screen (Call, Menu, Order, Reserve).
  // Shown only on phones by CSS. The Order item carries the takeout count and opens the order when there is one.
  const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const QUICK = [
    ["Call", "tel:+14159818988", "", ico('<path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a1.6 1.6 0 0 1-1.7 1.6A16.5 16.5 0 0 1 5 5.2a1.6 1.6 0 0 1 1.6-1.7z"/>')],
    ["Menu", "menu.html", "menu", ico('<path d="M4 5.5c2.6-.9 5.3-.6 8 1v13c-2.7-1.6-5.4-1.9-8-1z"/><path d="M20 5.5c-2.6-.9-5.3-.6-8 1v13c2.7-1.6 5.4-1.9 8-1z"/>')],
    ["Order", "order.html", "order", ico('<path d="M5 8h14l-1 12H6z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>')],
    ["Reserve", "reservations.html", "reservations", ico('<rect x="4" y="5.5" width="16" height="14.5" rx="1"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>')],
  ];
  const quick = document.createElement("nav");
  quick.className = "quickbar";
  quick.setAttribute("aria-label", "Quick actions");
  quick.innerHTML = QUICK.map(([label, href, key, svg]) =>
    `<a href="${href}"${key && key === current ? ' aria-current="page"' : ""}${key === "order" ? ' class="qb-order"' : ""}>${svg}<span>${label}</span>${key === "order" ? '<b class="qb-n" hidden></b>' : ""}</a>`
  ).join("");
  document.body.append(quick);
  const qOrder = quick.querySelector(".qb-order"), qN = quick.querySelector(".qb-n");
  let lastN = -1;
  const orderCount = () => {
    if (window.ZYOrder) return window.ZYOrder.count();
    try { return (JSON.parse(localStorage.getItem("zy-order")) || { items: [] }).items.reduce((n, i) => n + (i.qty || 0), 0); } catch (e) { return 0; }
  };
  const syncQuick = () => {
    const n = orderCount();
    qN.hidden = n < 1; qN.textContent = n;
    qOrder.setAttribute("aria-label", n ? `Order, ${n} ${n > 1 ? "items" : "item"}` : "Order");
    if (lastN >= 0 && n > lastN) { qN.classList.remove("bump"); void qN.offsetWidth; qN.classList.add("bump"); }
    lastN = n;
  };
  qOrder.addEventListener("click", (e) => { if (window.ZYOrder && window.ZYOrder.count() > 0) { e.preventDefault(); window.ZYOrder.open(); } });
  document.addEventListener("zy-order", syncQuick);
  addEventListener("storage", (e) => { if (e.key === "zy-order") syncQuick(); });
  addEventListener("DOMContentLoaded", syncQuick);
  syncQuick();

  // Concept label: shown on every page so visitors know this is a design prototype, not the official site.
  // Hidden only inside the project page's preview frames.
  // It can be closed; it stays closed for the rest of the visit.
  if (window.self === window.top && sessionStorage.getItem("zy-concept-hidden") !== "1") {
    const note = document.createElement("div");
    note.className = "concept-note";
    note.setAttribute("role", "note");
    note.innerHTML = `<a href="../index.html"><i></i><span><b>Design concept</b> · Not the official Z&amp;Y Restaurant website</span><em>Project overview</em></a>` +
      `<button type="button" class="concept-x" aria-label="Hide the design concept label">×</button>`;
    note.querySelector(".concept-x").addEventListener("click", () => { sessionStorage.setItem("zy-concept-hidden", "1"); note.remove(); });
    document.body.append(note);
  }

  // Toast
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.append(toast);
  let tId;
  window.showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(tId);
    tId = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  // [data-toast] on links/buttons/forms (prototype stand-ins for external services)
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a[data-toast], button[data-toast]");
    if (el) { e.preventDefault(); showToast(el.dataset.toast); }
  });
  document.addEventListener("submit", (e) => {
    const f = e.target;
    e.preventDefault();
    if (f.dataset.next) { if (f.dataset.save) f.dataset.save.split(",").forEach((k) => { const v = f.elements[k]; if (v) sessionStorage.setItem(k, v.value); }); go(f.dataset.next); return; }
    showToast(f.dataset.toast || "Submitted");
    f.reset();
    f.querySelectorAll(".counter").forEach((c) => (c.textContent = "0/250"));
    f.querySelectorAll(".upload span").forEach((s) => (s.textContent = "Add a file"));
  });

  // Character counters
  document.querySelectorAll("textarea[maxlength]").forEach((ta) => {
    const c = ta.parentElement.querySelector(".counter");
    if (!c) return;
    ta.addEventListener("input", () => (c.textContent = `${ta.value.length}/${ta.maxLength}`));
  });

  // File upload boxes
  document.querySelectorAll(".upload input[type=file]").forEach((inp) => {
    inp.addEventListener("change", () => {
      const s = inp.parentElement.querySelector("span");
      s.textContent = inp.files[0] ? inp.files[0].name : "Add a file";
    });
  });

  // ---------- Motion ----------
  // Page enter / leave
  requestAnimationFrame(() => document.body.classList.add("is-loaded"));
  const go = (href) => {
    if (reduce) { location.href = href; return; }
    document.body.classList.add("is-leaving");
    setTimeout(() => (location.href = href), 280);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.dataset.toast || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute("href");
    if (!href || href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href)) return;
    e.preventDefault();
    go(href);
  });
  window.addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("is-leaving"); });

  // Scroll-reveal: tag common blocks, stagger siblings
  const targets = document.querySelectorAll(
    "[data-reveal], main .text-block, main .btn-row, main .hero-text > *, .about-band .inner > *, .three-row > *, .reserve .text, .reserve .btn, .cuisine > *, .subs > *, .story > *, .experience > *, .grid > *, .form-group, .form-wrap > h1, .feature, .row > *, .stories > h1, .release > h2, .menu-section, .footer-cols > *"
  );
  targets.forEach((el) => {
    el.classList.add("reveal");
    const sibs = [...el.parentElement.children].filter((c) => targets.length && c.classList.contains("reveal"));
    el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 6) * 90}ms`);
  });
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach((el) => io.observe(el));
  }

  // Header shrink, progress bar, gentle parallax on full-bleed bands
  const bands = [...document.querySelectorAll("[data-parallax] img")];
  // Phones: the header slides away while scrolling down and comes back on any scroll up
  const phone = matchMedia("(max-width: 760px)");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle("scrolled", y > 24);
    if (!document.body.classList.contains("nav-open")) {
      if (phone.matches && y > 160 && y - lastY > 6) document.body.classList.add("hdr-hide");
      else if (lastY - y > 6 || y < 160 || !phone.matches) document.body.classList.remove("hdr-hide");
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (!reduce) bands.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.setProperty("--py", `${p * -60}px`);
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
