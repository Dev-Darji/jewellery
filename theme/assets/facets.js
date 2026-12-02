/*
  Collection filters and sorting without page reloads (Section Rendering API).
  Without JS the form submits normally, so filtering still works.
*/
(() => {
  'use strict';

  class CollectionFilters {
    constructor(root) {
      this.root = root;
      this.sectionId = root.dataset.sectionId;
      this.form = document.getElementById(root.dataset.formId);
      this.requestId = 0;
      if (!this.form) return;

      const submitDebounced = window.Theme.debounce(() => this.submit(), 400);

      document.addEventListener('change', (event) => {
        if (event.target.form !== this.form) return;
        // Price inputs wait for typing to pause; checkboxes and sort apply at once.
        if (event.target.type === 'number') submitDebounced();
        else this.submit();
      });

      this.form.addEventListener('submit', (event) => {
        event.preventDefault();
        this.submit();
      });

      root.addEventListener('click', (event) => {
        const link = event.target.closest('[data-facets-link]');
        if (!link) return;
        event.preventDefault();
        this.render(new URL(link.href, window.location.origin).search);
      });

      window.addEventListener('popstate', () => this.render(window.location.search, false));
    }

    submit() {
      const params = new URLSearchParams();
      new FormData(this.form).forEach((value, key) => {
        if (value !== '') params.append(key, value);
      });
      this.render(`?${params.toString()}`);
    }

    async render(search, push = true) {
      const requestId = ++this.requestId;
      const url = `${window.location.pathname}${search}`;
      const results = this.root.querySelector('[data-collection-results]');
      results.classList.add('is-loading');
      results.setAttribute('aria-busy', 'true');

      try {
        const doc = await window.Theme.fetchSection(url, this.sectionId);
        if (requestId !== this.requestId) return;
        const fresh = doc.querySelector('[data-collection]');
        if (!fresh) throw new Error('Missing collection markup');

        this.swap(fresh, '[data-collection-results]');
        this.swap(fresh, '[data-collection-count]');
        this.swap(fresh, '[data-active-filter-count]');
        this.swapFacets(fresh);

        if (push) window.history.pushState({}, '', url);
      } catch (error) {
        window.location.href = url;
      } finally {
        const current = this.root.querySelector('[data-collection-results]');
        current.classList.remove('is-loading');
        current.removeAttribute('aria-busy');
      }
    }

    swap(fresh, selector) {
      const current = this.root.querySelector(selector);
      const next = fresh.querySelector(selector);
      if (current && next) current.replaceWith(next);
    }

    // Replace filter groups but keep open/closed state and keyboard focus.
    swapFacets(fresh) {
      const current = this.root.querySelector('[data-facets-content]');
      const next = fresh.querySelector('[data-facets-content]');
      if (!current || !next) return;

      const openStates = Array.from(current.querySelectorAll('details')).map((d) => d.open);
      const focusedId = current.contains(document.activeElement) ? document.activeElement.id : null;

      current.replaceWith(next);

      next.querySelectorAll('details').forEach((details, index) => {
        if (openStates[index] !== undefined) details.open = openStates[index];
      });
      if (focusedId) {
        const target = document.getElementById(focusedId);
        if (target) target.focus({ preventScroll: true });
      }
    }
  }

  const init = (root = document) => {
    root.querySelectorAll('[data-collection]').forEach((el) => {
      if (el.dataset.facetsReady) return;
      el.dataset.facetsReady = 'true';
      new CollectionFilters(el);
    });
  };

  document.addEventListener('shopify:section:load', (event) => init(event.target));
  init();
})();
