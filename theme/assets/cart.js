/*
  Cart API helpers shared by the product form, cart drawer and cart page.
  Uses the AJAX Cart API with bundled section rendering, so the drawer and cart page
  are re-rendered by Liquid after every change (prices stay correctly formatted).
  Exposes window.Theme.cart = { add, change, updateNote, render, updateCount }.
*/
(() => {
  'use strict';

  const strings = window.themeStrings || {};
  const routes = window.routes || {};
  const DRAWER_SECTION = 'cart-drawer';
  const parse = (html) => new DOMParser().parseFromString(html, 'text/html');

  function sectionIds() {
    const ids = [];
    if (document.getElementById('CartDrawer')) ids.push(DRAWER_SECTION);
    const page = document.querySelector('[data-cart-page]');
    if (page) ids.push(page.dataset.sectionId);
    return ids;
  }

  async function post(url, body) {
    const isForm = body instanceof FormData;
    const response = await fetch(url, {
      method: 'POST',
      headers: isForm
        ? { Accept: 'application/json' }
        : { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: isForm ? body : JSON.stringify(body),
    });

    let data = {};
    try {
      data = await response.json();
    } catch (error) {
      /* empty or non-JSON body */
    }
    if (!response.ok || data.status) {
      throw new Error(data.description || data.message || strings.cartError);
    }
    return data;
  }

  function updateCount(count, label) {
    document.querySelectorAll('[data-cart-count]').forEach((bubble) => {
      bubble.textContent = count > 99 ? '99+' : String(count);
      bubble.hidden = count === 0;
    });
    if (label) {
      document.querySelectorAll('[data-cart-count-label]').forEach((el) => {
        el.textContent = label;
      });
    }
  }

  function render(sections) {
    if (!sections) return;
    let countSource = null;

    if (sections[DRAWER_SECTION]) {
      const doc = parse(sections[DRAWER_SECTION]);
      const fresh = doc.getElementById('CartDrawerContents');
      const current = document.getElementById('CartDrawerContents');
      if (fresh && current) current.innerHTML = fresh.innerHTML;
      countSource = doc;
    }

    const page = document.querySelector('[data-cart-page]');
    if (page && sections[page.dataset.sectionId]) {
      const doc = parse(sections[page.dataset.sectionId]);
      const fresh = doc.querySelector('[data-cart-page]');
      if (fresh) page.innerHTML = fresh.innerHTML;
      countSource = countSource || doc;
    }

    const countEl = countSource && countSource.querySelector('[data-cart-count-value]');
    if (countEl) updateCount(Number(countEl.dataset.cartCountValue), countEl.dataset.cartCountLabel);
  }

  async function add(formData) {
    const ids = sectionIds();
    if (ids.length) {
      formData.append('sections', ids.join(','));
      formData.append('sections_url', window.location.pathname);
    }
    const data = await post(`${routes.cart_add_url}.js`, formData);
    render(data.sections);
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
    return data;
  }

  function showError(origin, message) {
    const root = (origin && origin.closest('[data-cart-root]')) || document;
    const box = root.querySelector('[data-cart-error]');
    if (!box) return;
    box.textContent = message;
    box.hidden = false;
  }

  async function change(line, quantity, origin) {
    const item = origin && origin.closest('[data-cart-item]');
    if (item) item.classList.add('is-updating');
    const focusedId = document.activeElement ? document.activeElement.id : null;

    try {
      const data = await post(`${routes.cart_change_url}.js`, {
        line,
        quantity,
        sections: sectionIds(),
        sections_url: window.location.pathname,
      });
      render(data.sections);

      const target = focusedId && document.getElementById(focusedId);
      if (target) {
        target.focus({ preventScroll: true });
      } else {
        const fallback = document.querySelector('#CartDrawer.is-open [data-drawer-panel], [data-cart-page] h1');
        if (fallback) {
          fallback.setAttribute('tabindex', '-1');
          fallback.focus({ preventScroll: true });
        }
      }
      document.dispatchEvent(new CustomEvent('cart:updated', { detail: data }));
    } catch (error) {
      if (item) item.classList.remove('is-updating');
      showError(origin, error.message);
    }
  }

  async function updateNote(note) {
    try {
      await post(`${routes.cart_update_url}.js`, { note });
    } catch (error) {
      /* note saves again on checkout through the form field */
    }
  }

  /* ---------- Drawer and cart page interactions (delegated) ---------- */
  const lineTimers = new Map();

  document.addEventListener('change', (event) => {
    const input = event.target.closest('[data-cart-qty]');
    if (!input) return;
    const line = Number(input.dataset.line);
    clearTimeout(lineTimers.get(line));
    lineTimers.set(
      line,
      setTimeout(() => change(line, Math.max(0, Number(input.value) || 0), input), 300)
    );
  });

  document.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-cart-remove]');
    if (!remove) return;
    event.preventDefault();
    change(Number(remove.dataset.line), 0, remove);
  });

  let noteTimer;
  document.addEventListener('input', (event) => {
    const note = event.target.closest('[data-cart-note]');
    if (!note) return;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => updateNote(note.value), 500);
  });

  window.Theme = window.Theme || {};
  window.Theme.cart = { add, change, updateNote, render, updateCount };
})();
