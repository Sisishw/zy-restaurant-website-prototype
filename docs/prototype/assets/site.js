// Z&Y prototype: shared header, slide-out nav, footer, motion and small interactions.
(function () {
  const PAGES = [
    ["Menu", "menu.html", "menu"],
    ["Reservations", "reservations.html", "reservations"],
    ["About", "about.html", "about"],
    ["Gallery", "gallery.html", "gallery"],
    ["Order Online", "order.html", "order"],
    ["Careers", "careers.html", "careers"],
    ["Contact", "contact.html", "contact"],
    ["Press", "press.html", "press"],
  ];
  const current = document.body.dataset.page;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Drawer
  const drawer = document.createElement("nav");
  drawer.className = "drawer";
  drawer.setAttribute("aria-label", "Main");
  drawer.innerHTML =
    PAGES.map(([label, href, key], i) =>
      `<a href="${href}" style="--i:${i}"${key === current ? ' aria-current="page"' : ""}><span>${label}</span></a>`
    ).join("") +
    `<div class="drawer-foot" style="--i:${PAGES.length}">655 Jackson Street<br>(415) 981-8988</div>`;
  document.body.prepend(drawer);

  // Scroll progress
  const progress = document.createElement("div");
  progress.className = "progress";
  document.body.prepend(progress);

  // Header
  const shell = document.querySelector(".shell");
  const header = document.createElement("header");
  header.className = "header";
  header.innerHTML = `
    <button class="icon-btn" id="navToggle" aria-label="Open menu" aria-expanded="false">
      <img class="ico-open" src="assets/home/hamburger.svg" alt="">
      <img class="ico-close" src="assets/icons/close.svg" alt="">
    </button>
    <a class="logo" href="index.html" aria-label="Z&amp;Y Restaurant home"><img src="assets/home/logo.png" alt="Z &amp; Y Restaurant"></a>
    <a class="header-cta" href="reservations.html">Reservations</a>`;
  shell.prepend(header);

  const toggle = header.querySelector("#navToggle");
  const setNav = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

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
      <div class="footer-hours">
        <div class="title">Opening Hours</div>
        <div class="lines">Mon: 11:30am - 3pm | 4:30 - 9pm<br>Tue: Closed<br>Wed: 11:30am - 3pm | 4:30 - 9pm<br>Thu: 11:30am - 3pm | 4:30 - 9pm<br>Fri: 11:30am - 3pm | 4:30 - 9pm<br>Sat: 11:30am - 3pm | 4:30 - 9pm<br>Sun: 11:30am - 3pm | 4:30 - 9pm</div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="socials">
        ${[1, 2, 3, 4, 5].map((n) => `<a href="#" data-toast="Opens social profile"><img src="assets/home/social${n}.svg" alt=""></a>`).join("")}
      </div>
      <div class="footer-legal">
        <p>655 Jackson Street, San Francisco, CA 94133 | (415) 981-8988</p>
        <p class="faint">Privacy And Cookie Policy | Z &amp; Y Restaurant © 2008-2026 - All rights reserved</p>
      </div>
    </div>`;
  shell.append(footer);

  // Concept label: shown on every page so visitors know this is a design prototype, not the official site.
  // Hidden only inside the project page's preview frames.
  if (window.self === window.top) {
    const note = document.createElement("a");
    note.className = "concept-note";
    note.href = "../index.html";
    note.innerHTML = `<i></i><span><b>Design concept</b> · Not the official Z&amp;Y Restaurant website</span><em>Project overview</em>`;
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
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle("scrolled", y > 24);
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
