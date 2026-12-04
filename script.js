document.documentElement.classList.replace("no-js", "js");

const header = document.querySelector("[data-header]");
const navToggle = document.querySelector(".nav-toggle");
const mobileDialog = document.getElementById("mobile-nav-dialog");
const closeDialogBtn = mobileDialog?.querySelector(".dialog-close");
const scrollProgress = document.querySelector("[data-scroll-progress]");

/* Cached scrollable height updated via ResizeObserver (zero forced reflow on scroll) */
let cachedScrollableHeight = Math.max(
  0,
  document.documentElement.scrollHeight - window.innerHeight
);

const updateScrollMetrics = () => {
  cachedScrollableHeight = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
};

if ("ResizeObserver" in window) {
  const resizeObserver = new ResizeObserver(updateScrollMetrics);
  resizeObserver.observe(document.documentElement);
}

const applyScrollVisuals = () => {
  const y = window.scrollY;
  header?.classList.toggle("is-scrolled", y > 12);
  const progress =
    cachedScrollableHeight > 0 ? Math.min(y / cachedScrollableHeight, 1) : 0;
  scrollProgress?.style.setProperty("--scroll-progress", progress.toFixed(4));
};

let scrollRaf = null;
const requestScrollUpdate = () => {
  if (scrollRaf !== null) return;
  scrollRaf = window.requestAnimationFrame(() => {
    applyScrollVisuals();
    scrollRaf = null;
  });
};

applyScrollVisuals();
window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", () => {
  updateScrollMetrics();
  if (window.innerWidth > 820 && mobileDialog?.open) {
    mobileDialog.close();
  }
  requestScrollUpdate();
});

/* Accessible Mobile Navigation <dialog> */
if (navToggle && mobileDialog && typeof mobileDialog.showModal === "function") {
  navToggle.addEventListener("click", () => {
    if (mobileDialog.open) {
      mobileDialog.close();
      return;
    }
    mobileDialog.showModal();
    navToggle.setAttribute("aria-expanded", "true");
  });

  closeDialogBtn?.addEventListener("click", () => {
    mobileDialog.close();
  });

  mobileDialog.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (mobileDialog.open) mobileDialog.close();
    });
  });

  mobileDialog.addEventListener("close", () => {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.focus();
  });

  /* Light-dismiss fallback for browsers without closedby="any" */
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    let pointerStartedOutside = false;
    mobileDialog.addEventListener("pointerdown", (event) => {
      pointerStartedOutside = event.target === mobileDialog;
    });
    mobileDialog.addEventListener("pointerup", (event) => {
      if (pointerStartedOutside && event.target === mobileDialog) {
        mobileDialog.close();
      }
      pointerStartedOutside = false;
    });
  }
}

/* Interactive Evidence-to-Decision Architecture Tabs */
document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const container = tablist.closest("[data-arch-explorer]") || document;

  const activateTab = (nextTab, focus = false) => {
    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panelId = tab.getAttribute("aria-controls");
      const panel = panelId ? container.querySelector(`#${panelId}`) : null;
      if (panel) {
        panel.hidden = !selected;
      }
    });
    if (focus) nextTab.focus();
    nextTab.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab, false));

    tab.addEventListener("keydown", (event) => {
      let targetIndex = null;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        targetIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        targetIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        targetIndex = 0;
      } else if (event.key === "End") {
        targetIndex = tabs.length - 1;
      }
      if (targetIndex !== null) {
        event.preventDefault();
        activateTab(tabs[targetIndex], true);
      }
    });
  });
});

/* Subtle Non-Hiding Scroll Reveal */
const initializeReveals = () => {
  const targets = [...document.querySelectorAll(".reveal")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window) || targets.length === 0) {
    return;
  }

  const vh = window.innerHeight;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -6%", threshold: 0.05 }
  );

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > vh) {
      el.classList.add("will-reveal");
      observer.observe(el);
    } else {
      el.classList.add("is-visible");
    }
  });
};

initializeReveals();
