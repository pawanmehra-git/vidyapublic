/* Vidya Public School - shared interactions */

const qs = (s, el = document) => el.querySelector(s);
const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));

function setAriaCurrent() {
  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  qsa('a[data-nav]').forEach((a) => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    const isCurrent =
      (path === "" || path === "index.html") ? (href === "index.html" || href === "./" || href === "#top" || href === "index.html#top") :
      href.endsWith(path);
    if (isCurrent) a.setAttribute("aria-current", "page");
  });
}

function setupMobileNav() {
  const hamburger = qs("[data-hamburger]");
  const backdrop = qs("[data-drawer-backdrop]");
  const drawer = qs("[data-drawer]");
  const closeBtn = qs("[data-drawer-close]");
  if (!hamburger || !backdrop || !drawer) return;

  const open = () => {
    document.documentElement.classList.add("nav-open");
    document.body.style.overflow = "hidden";
    hamburger.setAttribute("aria-expanded", "true");
    drawer.setAttribute("aria-hidden", "false");
    const focusTarget = qs("a, button", drawer);
    focusTarget?.focus?.();
  };
  const close = () => {
    document.documentElement.classList.remove("nav-open");
    document.body.style.overflow = "";
    hamburger.setAttribute("aria-expanded", "false");
    drawer.setAttribute("aria-hidden", "true");
    hamburger.focus?.();
  };

  hamburger.addEventListener("click", () => {
    const isOpen = document.documentElement.classList.contains("nav-open");
    isOpen ? close() : open();
  });
  backdrop.addEventListener("click", close);
  closeBtn?.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.documentElement.classList.contains("nav-open")) close();
  });
  qsa("a", drawer).forEach((a) => a.addEventListener("click", close));
}

function setupRevealOnScroll() {
  const els = qsa("[data-reveal]");
  if (!els.length) return;

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduce) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { root: null, rootMargin: "0px 0px -10% 0px", threshold: 0.12 }
  );
  els.forEach((el) => io.observe(el));
}

function setupSmoothScrollForAnchors() {
  // For in-page anchors (homepage sections)
  qsa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.pushState(null, "", id);
    });
  });
}

function setupScrollToTop() {
  const btn = qs("[data-to-top]");
  if (!btn) return;

  const onScroll = () => {
    const show = window.scrollY > 500;
    btn.classList.toggle("is-visible", show);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

function setupGalleryLightbox() {
  const lightbox = qs("[data-lightbox]");
  const img = qs("[data-lightbox-img]");
  const title = qs("[data-lightbox-title]");
  const closeBtn = qs("[data-lightbox-close]");
  if (!lightbox || !img || !closeBtn) return;

  const open = (src, label) => {
    img.src = src;
    img.alt = label || "Gallery image";
    if (title) title.textContent = label || "Gallery";
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus?.();
  };
  const close = () => {
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    img.src = "";
  };

  qsa("[data-gallery-item]").forEach((item) => {
    item.addEventListener("click", () => {
      const src = item.getAttribute("data-full") || item.getAttribute("data-src");
      const label = item.getAttribute("data-label") || "Gallery";
      if (src) open(src, label);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        item.click();
      }
    });
  });

  closeBtn.addEventListener("click", close);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.getAttribute("aria-hidden") === "false") close();
  });
}

function setupPageLoader() {
  const loader = qs("[data-loader]");
  if (!loader) return;
  window.addEventListener("load", () => {
    // Small delay for a smoother “page transition” feel
    setTimeout(() => loader.setAttribute("aria-hidden", "true"), 150);
  });
}

function setupAnnouncementsEntrance() {
  const list = qs("[data-announcements]");
  if (!list) return;
  // Stagger in on load (still respects reduce motion via CSS override)
  qsa("[data-announce-card]", list).forEach((card, idx) => {
    card.style.transitionDelay = `${Math.min(idx * 70, 420)}ms`;
  });
}

function setupGallerySectionFilter() {
  const items = qsa("[data-gallery-item]");
  const filters = qsa("[data-gallery-filter]");
  if (!items.length || !filters.length) return;

  const params = new URLSearchParams(window.location.search);
  const requested = (params.get("section") || "all").toLowerCase();

  const apply = (section) => {
    items.forEach((item) => {
      const itemSection = (item.getAttribute("data-section") || "all").toLowerCase();
      const show = section === "all" || itemSection === section;
      item.style.display = show ? "" : "none";
    });
    filters.forEach((f) => {
      f.classList.toggle("is-active", (f.getAttribute("data-gallery-filter") || "").toLowerCase() === section);
    });
  };

  const allowed = new Set(filters.map((f) => (f.getAttribute("data-gallery-filter") || "").toLowerCase()));
  apply(allowed.has(requested) ? requested : "all");
}

document.addEventListener("DOMContentLoaded", () => {
  setAriaCurrent();
  setupMobileNav();
  setupRevealOnScroll();
  setupSmoothScrollForAnchors();
  setupScrollToTop();
  setupGalleryLightbox();
  setupPageLoader();
  setupAnnouncementsEntrance();
  setupGallerySectionFilter();
});

