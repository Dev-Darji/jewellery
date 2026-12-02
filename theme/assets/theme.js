/*
  Atelier theme helpers (no dependencies, loaded with defer).
  - Header: scroll state and --header-height
  - Drawers and modals: open/close, focus trap, Escape, focus restore, scroll lock
  - Desktop submenus: click/keyboard disclosure
  - Announcement bar: dismiss
  - Forms: "Sending..." state on submit
  Exposes window.Theme so later modules (cart drawer, predictive search) can reuse the drawer helpers.
*/
(() => {
  'use strict';

  const FOCUSABLE = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'iframe',
    'summary',
    '[tabindex]:not([tabindex="-1"])',
    '[contenteditable="true"]',
  ].join(',');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function getFocusable(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE)).filter(
      (el) => el.getClientRects().length > 0 && !el.closest('[hidden]')
    );
  }

  function trapFocus(container, event) {
    const items = getFocusable(container);
    if (!items.length) {
      event.preventDefault();
      container.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (!container.contains(active)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && (active === first || active === container)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- Scroll lock (counted, so stacked drawers unlock correctly) ---------- */
  let lockCount = 0;

  function lockScroll() {
    if (lockCount === 0) {
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.setProperty('--scrollbar-width', `${scrollbar}px`);
      document.body.classList.add('scroll-locked', 'drawer-open');
    }
    lockCount += 1;
  }

  function unlockScroll() {
    if (lockCount === 0) return;
    lockCount -= 1;
    if (lockCount === 0) {
      document.body.classList.remove('scroll-locked', 'drawer-open');
    }
  }

  /* ---------- Drawer ---------- */
  const drawers = new Map();

  class Drawer {
    constructor(el) {
      this.el = el;
      this.panel = el.querySelector('[data-drawer-panel]') || el;
      this.opener = null;
      this.isOpen = false;
      this.hideTimer = null;
      this.onKeydown = this.onKeydown.bind(this);

      // Delegated, so close buttons inside re-rendered content (cart drawer) keep working.
      el.addEventListener('click', (event) => {
        if (event.target.closest('[data-drawer-close]')) this.close();
      });
    }

    open(opener) {
      if (this.isOpen) return;
      drawers.forEach((drawer) => {
        if (drawer !== this && drawer.isOpen) drawer.close(false);
      });

      this.opener = opener || document.activeElement;
      this.isOpen = true;
      clearTimeout(this.hideTimer);

      this.el.hidden = false;
      // Panels that are only a dialog on small screens (collection filters) get their role while open.
      if (this.panel.dataset.dialogLabel) {
        this.panel.setAttribute('role', 'dialog');
        this.panel.setAttribute('aria-modal', 'true');
        this.panel.setAttribute('aria-label', this.panel.dataset.dialogLabel);
      }
      void this.el.offsetWidth; // commit the closed state so the open transition runs
      this.el.classList.add('is-open');
      this.setExpanded(true);
      lockScroll();
      document.addEventListener('keydown', this.onKeydown);

      const target =
        this.el.querySelector('[data-drawer-autofocus]') || getFocusable(this.panel)[0] || this.panel;
      target.focus({ preventScroll: true });

      this.el.dispatchEvent(new CustomEvent('drawer:open', { bubbles: true }));
    }

    close(restoreFocus = true) {
      if (!this.isOpen) return;
      this.isOpen = false;

      this.el.classList.remove('is-open');
      this.setExpanded(false);
      unlockScroll();
      document.removeEventListener('keydown', this.onKeydown);

      const delay = reducedMotion.matches ? 0 : 320;
      this.hideTimer = setTimeout(() => {
        if (this.isOpen) return;
        this.el.hidden = true;
        if (this.panel.dataset.dialogLabel) {
          this.panel.removeAttribute('role');
          this.panel.removeAttribute('aria-modal');
          this.panel.removeAttribute('aria-label');
        }
      }, delay);

      if (restoreFocus && this.opener && document.contains(this.opener)) {
        this.opener.focus({ preventScroll: true });
      }

      this.el.dispatchEvent(new CustomEvent('drawer:close', { bubbles: true }));
    }

    toggle(opener) {
      if (this.isOpen) this.close();
      else this.open(opener);
    }

    setExpanded(value) {
      document.querySelectorAll(`[aria-controls="${this.el.id}"]`).forEach((button) => {
        button.setAttribute('aria-expanded', String(value));
      });
    }

    onKeydown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.close();
      } else if (event.key === 'Tab') {
        trapFocus(this.panel, event);
      }
    }

    destroy() {
      if (this.isOpen) this.close(false);
      clearTimeout(this.hideTimer);
    }
  }

  function initDrawers(root) {
    root.querySelectorAll('[data-drawer]').forEach((el) => {
      if (!el.id) return;
      const existing = drawers.get(el.id);
      if (existing && existing.el === el) return;
      if (existing) existing.destroy();
      drawers.set(el.id, new Drawer(el));
    });
  }

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-drawer-open]');
    if (!opener) return;
    const drawer = drawers.get(opener.getAttribute('aria-controls'));
    if (!drawer) return;
    event.preventDefault();
    drawer.toggle(opener);
  });

  /* ---------- Header ---------- */
  let headerController = null;

  function initSubmenus(header, signal) {
    const toggles = Array.from(header.querySelectorAll('[data-submenu-toggle]'));
    if (!toggles.length) return;

    const isOpen = (toggle) => toggle.getAttribute('aria-expanded') === 'true';
    const sync = () => header.classList.toggle('has-open-submenu', toggles.some(isOpen));
    const setOpen = (toggle, open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.closest('.nav__item').classList.toggle('is-open', open);
    };
    const closeAll = (except) => {
      toggles.forEach((toggle) => {
        if (toggle !== except) setOpen(toggle, false);
      });
      sync();
    };

    toggles.forEach((toggle) => {
      const item = toggle.closest('.nav__item');

      toggle.addEventListener(
        'click',
        () => {
          const open = !isOpen(toggle);
          closeAll(toggle);
          setOpen(toggle, open);
          sync();
        },
        { signal }
      );

      item.addEventListener(
        'keydown',
        (event) => {
          if (event.key === 'Escape' && isOpen(toggle)) {
            setOpen(toggle, false);
            sync();
            toggle.focus();
          }
        },
        { signal }
      );

      item.addEventListener(
        'focusout',
        (event) => {
          if (!item.contains(event.relatedTarget)) {
            setOpen(toggle, false);
            sync();
          }
        },
        { signal }
      );
    });

    document.addEventListener(
      'click',
      (event) => {
        if (!header.contains(event.target)) closeAll();
      },
      { signal }
    );
  }

  function initHeader(root) {
    const header = root.querySelector('[data-header]');
    if (!header || header.dataset.ready) return;
    header.dataset.ready = 'true';

    if (headerController) headerController.abort();
    headerController = new AbortController();
    const { signal } = headerController;

    const setHeight = () => {
      document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
    };
    setHeight();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(setHeight);
      observer.observe(header);
      signal.addEventListener('abort', () => observer.disconnect());
    } else {
      window.addEventListener('resize', setHeight, { signal });
    }

    let ticking = false;
    const updateScrolled = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateScrolled);
        }
      },
      { passive: true, signal }
    );
    updateScrolled();

    initSubmenus(header, signal);
  }

  /* ---------- Announcement bar ---------- */
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-announcement-dismiss]');
    if (!button) return;
    const bar = button.closest('[data-announcement]');
    if (!bar) return;
    const key = bar.dataset.announcementKey;
    try {
      window.localStorage.setItem('announcement-dismissed', key);
    } catch (error) {
      /* storage blocked: dismiss for this page view only */
    }
    document.documentElement.setAttribute('data-announcement-dismissed', key);
    bar.hidden = true;
  });

  /* ---------- Form submit state ---------- */
  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.hasAttribute('data-loading-form')) return;
    if (event.defaultPrevented) return;

    const button = form.querySelector('[type="submit"]');
    if (!button || !button.dataset.loadingText) return;
    button.dataset.originalText = button.textContent;
    button.textContent = button.dataset.loadingText;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
  });

  // Restore buttons when the page is shown again from the back/forward cache.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    document.querySelectorAll('[data-loading-form] [aria-busy="true"]').forEach((button) => {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      if (button.dataset.originalText) button.textContent = button.dataset.originalText;
    });
  });

  /* ---------- Accordions: <details data-accordion> with animated open/close ---------- */
  document.addEventListener('click', (event) => {
    const summary = event.target.closest('details[data-accordion] > summary');
    if (!summary || reducedMotion.matches) return;
    const details = summary.parentElement;
    const content = details.querySelector(':scope > [data-accordion-content]');
    if (!content || details.dataset.animating) return;

    event.preventDefault();
    details.dataset.animating = 'true';
    const opening = !details.open;
    if (opening) details.open = true;

    const start = opening ? 0 : content.scrollHeight;
    const end = opening ? content.scrollHeight : 0;
    const animation = content.animate(
      [
        { height: `${start}px`, opacity: opening ? 0 : 1 },
        { height: `${end}px`, opacity: opening ? 1 : 0 },
      ],
      { duration: 260, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' }
    );
    content.style.overflow = 'hidden';
    animation.onfinish = () => {
      if (!opening) details.open = false;
      content.style.overflow = '';
      delete details.dataset.animating;
    };
  });

  /* ---------- Quantity steppers: [data-qty-minus] / [data-qty-plus] next to a number input ---------- */
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-qty-minus], [data-qty-plus]');
    if (!button) return;
    const input = button.parentElement.querySelector('input[type="number"]');
    if (!input) return;
    const min = input.min !== '' ? Number(input.min) : 0;
    const max = input.max !== '' ? Number(input.max) : Infinity;
    const step = button.hasAttribute('data-qty-plus') ? 1 : -1;
    const value = Math.min(max, Math.max(min, (Number(input.value) || 0) + step));
    if (value === Number(input.value)) return;
    input.value = value;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  /* ---------- Background videos respect reduced motion ---------- */
  function initVideos(root) {
    if (!reducedMotion.matches) return;
    root.querySelectorAll('video[autoplay]').forEach((video) => {
      video.removeAttribute('autoplay');
      video.pause();
    });
  }

  function debounce(fn, wait = 250) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  /* Fetch a page with ?section_id= and return the parsed section element. */
  async function fetchSection(url, sectionId) {
    const target = new URL(url, window.location.origin);
    target.searchParams.set('section_id', sectionId);
    const response = await fetch(target.toString(), { headers: { Accept: 'text/html' } });
    if (!response.ok) throw new Error(`Section request failed: ${response.status}`);
    const html = await response.text();
    return new DOMParser().parseFromString(html, 'text/html');
  }

  /* ---------- Init and Theme Editor support ---------- */
  function init(root = document) {
    initDrawers(root);
    initHeader(root);
    initVideos(root);
  }

  document.addEventListener('shopify:section:load', (event) => init(event.target));

  document.addEventListener('shopify:section:unload', (event) => {
    event.target.querySelectorAll('[data-drawer]').forEach((el) => {
      const drawer = drawers.get(el.id);
      if (drawer && drawer.el === el) {
        drawer.destroy();
        drawers.delete(el.id);
      }
    });
    if (event.target.querySelector('[data-header]') && headerController) {
      headerController.abort();
      headerController = null;
    }
  });

  window.Theme = {
    drawers,
    openDrawer: (id, opener) => drawers.get(id)?.open(opener),
    closeDrawer: (id) => drawers.get(id)?.close(),
    getFocusable,
    trapFocus,
    lockScroll,
    unlockScroll,
    debounce,
    fetchSection,
    reducedMotion,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => init());
  } else {
    init();
  }
})();
