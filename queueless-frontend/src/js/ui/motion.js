/**
 * Shared motion helpers for QueueLess.
 * Keeps transitions consistent across pages and respects reduced motion.
 */

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Toggle a loading state on a button.
 * The button is expected to contain a `.btn-spinner` element and its label
 * should be marked with `data-btn-label`.
 */
export function setButtonLoading(button, loading, loadingLabel = null) {
  if (!button) return;

  const label = button.querySelector("[data-btn-label]");

  if (loading) {
    if (label) {
      if (!("originalLabel" in button.dataset)) {
        button.dataset.originalLabel = label.textContent;
      }
      if (loadingLabel) label.textContent = loadingLabel;
    }

    button.classList.add("is-loading");
    button.setAttribute("aria-busy", "true");
    button.disabled = true;
    return;
  }

  if (label && button.dataset.originalLabel) {
    label.textContent = button.dataset.originalLabel;
    delete button.dataset.originalLabel;
  }

  button.classList.remove("is-loading");
  button.removeAttribute("aria-busy");
  button.disabled = false;
}

/**
 * Show a form error box with a subtle entrance + shake.
 */
export function showFormAlert(element, { shake = true } = {}) {
  if (!element) return;

  element.classList.remove("hidden");
  element.classList.add("flex");

  // Restart the animation even if the alert is already visible.
  element.classList.remove("is-visible", "is-shaking");
  void element.offsetWidth;

  element.classList.add("is-visible");
  if (shake && !prefersReducedMotion()) {
    element.classList.add("is-shaking");
  }
}

export function hideFormAlert(element) {
  if (!element) return;

  element.classList.remove("flex", "is-visible", "is-shaking");
  element.classList.add("hidden");
}

let navigationInProgress = false;
const NAVIGATION_FALLBACK_MS = 360;

function getMainElement() {
  return document.querySelector("main");
}

/**
 * Play the page exit transition, then navigate.
 * Falls back to an immediate redirect when reduced motion is requested.
 */
export function navigateWithTransition(
  url,
  mainElement = getMainElement(),
) {
  let destination;

  try {
    destination = new URL(url, window.location.href);
  } catch {
    window.location.href = url;
    return;
  }

  if (navigationInProgress) {
    return;
  }

  if (!mainElement || prefersReducedMotion()) {
    window.location.href = destination.href;
    return;
  }

  navigationInProgress = true;

  let navigated = false;
  let fallbackTimer = null;

  const onTransitionEnd = (event) => {
    if (event.target !== mainElement) return;
    if (event.propertyName !== "opacity" && event.propertyName !== "transform") {
      return;
    }
    go();
  };

  const cleanup = () => {
    mainElement.removeEventListener("transitionend", onTransitionEnd);
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  };

  const go = () => {
    if (navigated) return;
    navigated = true;
    cleanup();
    window.location.href = destination.href;
  };

  mainElement.classList.add("page-exit");
  mainElement.addEventListener("transitionend", onTransitionEnd);
  fallbackTimer = window.setTimeout(go, NAVIGATION_FALLBACK_MS);
}

/**
 * Backwards-compatible alias used by logout and redirect flows.
 */
export function exitAndNavigate(url, mainElement = getMainElement()) {
  navigateWithTransition(url, mainElement);
}

let navigationBound = false;

function shouldInterceptNavigation(event, anchor) {
  if (event.defaultPrevented) return false;
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return false;
  }

  if (anchor.hasAttribute("download")) return false;
  if (anchor.target && anchor.target !== "_self") return false;

  const rawHref = anchor.getAttribute("href");

  if (!rawHref || rawHref.startsWith("#")) return false;
  if (/^(mailto:|tel:|javascript:|blob:|data:)/i.test(rawHref)) return false;

  let url;

  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return false;
  }

  if (url.origin !== window.location.origin) return false;

  // Let same-page hash links scroll normally.
  if (
    url.pathname === window.location.pathname &&
    url.search === window.location.search &&
    url.hash
  ) {
    return false;
  }

  return true;
}

function handleDocumentNavigationClick(event) {
  const target = event.target;

  if (!(target instanceof Element)) return;

  const anchor = target.closest("a[href]");

  if (!anchor || !shouldInterceptNavigation(event, anchor)) return;

  event.preventDefault();
  navigateWithTransition(anchor.href);
}

function replayPageEnter() {
  const main = getMainElement();

  if (!main || prefersReducedMotion()) return;

  main.classList.remove("page-exit", "page-enter");
  void main.offsetWidth;
  main.classList.add("page-enter");
}

function setupNavigationTransitions() {
  if (navigationBound) return;
  navigationBound = true;

  document.addEventListener("click", handleDocumentNavigationClick);

  window.addEventListener("pageshow", (event) => {
    navigationInProgress = false;

    if (event.persisted) {
      replayPageEnter();
    }
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "complete") {
    setupNavigationTransitions();
  } else {
    document.addEventListener(
      "DOMContentLoaded",
      setupNavigationTransitions,
      { once: true },
    );
  }
}

let toastRegion = null;

function getToastRegion() {
  if (!toastRegion) {
    toastRegion = document.createElement("div");
    toastRegion.className = "toast-region";
    toastRegion.setAttribute("role", "status");
    toastRegion.setAttribute("aria-live", "polite");
    document.body.appendChild(toastRegion);
  }

  return toastRegion;
}

/**
 * Show a small auto-dismissing notification.
 * `type` can be "success" or "error".
 */
export function showToast(message, { type = "success", duration = 3500 } = {}) {
  const region = getToastRegion();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.dataset.type = type;
  toast.textContent = message;
  region.appendChild(toast);

  let removed = false;

  const remove = () => {
    if (removed) return;
    removed = true;

    if (prefersReducedMotion()) {
      toast.remove();
      return;
    }

    toast.classList.add("is-leaving");
    toast.addEventListener(
      "animationend",
      (event) => {
        if (event.animationName === "toast-out") toast.remove();
      },
      { once: true },
    );
    window.setTimeout(() => toast.remove(), 400);
  };

  const timer = window.setTimeout(remove, duration);
  toast.addEventListener("click", () => {
    window.clearTimeout(timer);
    remove();
  });
}

/* --------------------------------------------------------------------------
   Overlays, menus & drawers
   -------------------------------------------------------------------------- */

const openModals = new Set();
const modalState = new WeakMap();
let modalGlobalsBound = false;

function getFocusable(container) {
  if (!container) return [];

  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.getClientRects().length > 0);
}

function syncScrollLock() {
  document.documentElement.classList.toggle("modal-open", openModals.size > 0);
}

function topModal() {
  let top = null;

  for (const modal of openModals) {
    if (modal.isConnected) top = modal;
  }

  return top;
}

function dismissModal(modal) {
  if (!modal || modal.dataset.modalStatic !== undefined) return;

  const state = modalState.get(modal);

  if (state?.onDismiss) {
    state.onDismiss();
  } else {
    closeModal(modal);
  }
}

function bindModalGlobals() {
  if (modalGlobalsBound) return;
  modalGlobalsBound = true;

  document.addEventListener("keydown", (event) => {
    const top = topModal();
    if (!top) return;

    if (event.key === "Escape") {
      if (top.dataset.modalStatic !== undefined) return;
      event.preventDefault();
      dismissModal(top);
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = getFocusable(top);

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const activeInside = top.contains(document.activeElement);

    if (event.shiftKey && (document.activeElement === first || !activeInside)) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      (document.activeElement === last || !activeInside)
    ) {
      event.preventDefault();
      first.focus();
    }
  });
}

export function openModal(modal, { onDismiss = null, focus = true } = {}) {
  if (!modal) return;

  bindModalGlobals();

  if (!modal.dataset.modalClickBound) {
    modal.dataset.modalClickBound = "true";
    modal.addEventListener("click", (event) => {
      if (event.target === modal) dismissModal(modal);
    });
  }

  const existing = modalState.get(modal);

  if (!existing || !openModals.has(modal)) {
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    modalState.set(modal, { opener, onDismiss });
  } else if (onDismiss) {
    existing.onDismiss = onDismiss;
  }

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");

  openModals.delete(modal);
  openModals.add(modal);
  syncScrollLock();

  if (!focus) return;

  const target =
    modal.querySelector("[data-modal-autofocus]") ||
    getFocusable(modal)[0] ||
    modal.querySelector(".modal-panel");

  window.requestAnimationFrame(() => {
    if (modal.classList.contains("is-open")) {
      target?.focus?.({ preventScroll: true });
    }
  });
}

export function closeModal(modal) {
  if (!modal) return;

  const state = modalState.get(modal);
  const wasTop = topModal() === modal;

  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");

  openModals.delete(modal);
  syncScrollLock();
  modalState.delete(modal);

  if (wasTop && state?.opener?.isConnected) {
    state.opener.focus({ preventScroll: true });
  }
}

export function setMenuOpen(trigger, menu, open = null) {
  if (!menu) return false;

  const shouldOpen =
    open === null ? !menu.classList.contains("is-open") : Boolean(open);

  menu.classList.toggle("is-open", shouldOpen);
  trigger?.setAttribute("aria-expanded", String(shouldOpen));

  return shouldOpen;
}

export function closeMenu(trigger, menu) {
  return setMenuOpen(trigger, menu, false);
}

/**
 * Replay the subtle fade-up entrance on a view element.
 */
export function animateIn(element) {
  if (!element || prefersReducedMotion()) return;

  element.classList.remove("view-enter");
  void element.offsetWidth;
  element.classList.add("view-enter");
}

/**
 * Swap visible views, animating the ones that enter.
 */
export function swapViews(hideElements, showElements) {
  const hideList = Array.isArray(hideElements)
    ? hideElements
    : [hideElements];
  const showList = Array.isArray(showElements)
    ? showElements
    : [showElements];

  hideList.forEach((element) => element?.classList.add("hidden"));

  showList.forEach((element) => {
    if (!element) return;
    element.classList.remove("hidden");
    animateIn(element);
  });
}

/* --------------------------------------------------------------------------
   Scroll reveals
   -------------------------------------------------------------------------- */

let revealObserver = null;
let revealSetup = false;

function revealAll() {
  document.querySelectorAll(".reveal").forEach((element) => {
    element.classList.add("is-visible");
  });
}

function observeRevealNodes(root) {
  if (!revealObserver || !root) return;

  if (root instanceof Element && root.matches(".reveal")) {
    revealObserver.observe(root);
  }

  if (root.querySelectorAll) {
    root.querySelectorAll(".reveal").forEach((element) => {
      revealObserver.observe(element);
    });
  }
}

function setupRevealAnimations() {
  if (revealSetup || typeof document === "undefined") return;
  revealSetup = true;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    revealAll();
    return;
  }

  document.documentElement.classList.add("has-reveal");

  revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );

  observeRevealNodes(document.body);

  // Landing markup and dashboard views are injected after module evaluation.
  const mutationObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node instanceof Element) observeRevealNodes(node);
      });
    });
  });

  mutationObserver.observe(document.body, { childList: true, subtree: true });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupRevealAnimations, {
      once: true,
    });
  } else {
    setupRevealAnimations();
  }
}
