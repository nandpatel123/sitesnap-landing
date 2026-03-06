const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.getElementById("nav-links");

const closeMenu = () => {
  if (!navToggle || !navLinks) return;
  navLinks.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
};

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!navLinks.classList.contains("open")) return;
    const target = event.target;
    if (target instanceof Node && !navLinks.contains(target) && !navToggle.contains(target)) {
      closeMenu();
    }
  });
}

const setupRevealAnimations = () => {
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    [...group.children].forEach((child, index) => {
      child.classList.add("reveal");
      child.style.setProperty("--delay", `${index * 60}ms`);
    });
  });

  const revealItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -8% 0px",
    },
  );

  revealItems.forEach((item) => observer.observe(item));
};

const setupParallaxMotion = () => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const parallaxNodes = [...document.querySelectorAll("[data-parallax]")].map((element) => {
    const depth = Number.parseFloat(element.getAttribute("data-parallax") || "0");
    return {
      element,
      depth: Number.isFinite(depth) ? depth : 0,
      root: element.closest("[data-parallax-root]") || document.body,
    };
  });

  if (!parallaxNodes.length) return;

  let targetScrollY = window.scrollY || 0;
  let currentScrollY = targetScrollY;
  let isAnimating = false;

  const updateNodes = () => {
    currentScrollY += (targetScrollY - currentScrollY) * 0.11;
    const viewportHeight = window.innerHeight || 1;

    parallaxNodes.forEach(({ element, depth, root }) => {
      const rect = root.getBoundingClientRect();
      const absoluteTop = rect.top + targetScrollY;
      const smoothedTop = absoluteTop - currentScrollY;
      const centerDelta = smoothedTop + rect.height / 2 - viewportHeight / 2;
      const distanceRange = Math.max(1, viewportHeight / 2 + rect.height / 2);
      const normalized = Math.max(-1, Math.min(1, centerDelta / distanceRange));
      const shift = -normalized * depth;
      element.style.setProperty("--parallax-y", `${shift.toFixed(2)}px`);
    });

    if (Math.abs(targetScrollY - currentScrollY) > 0.1) {
      window.requestAnimationFrame(updateNodes);
      return;
    }

    isAnimating = false;
  };

  const requestUpdate = () => {
    targetScrollY = window.scrollY || window.pageYOffset || 0;
    if (isAnimating) return;
    isAnimating = true;
    window.requestAnimationFrame(updateNodes);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  requestUpdate();
};

window.addEventListener("DOMContentLoaded", () => {
  setupRevealAnimations();
  setupParallaxMotion();

  window.requestAnimationFrame(() => {
    document.body.classList.add("is-loaded");
  });
});
