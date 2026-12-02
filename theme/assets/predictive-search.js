/*
  Predictive search in the header search drawer.
  Results are rendered by sections/predictive-search.liquid (Section Rendering API).
  Keyboard: Down arrow moves from the input into the results, Up/Down move between results,
  Escape inside results returns to the input (Escape in the input closes the drawer).
*/
(() => {
  'use strict';

  class PredictiveSearch {
    constructor(form) {
      this.form = form;
      this.input = form.querySelector('[data-predictive-input]');
      const scope = form.closest('[data-drawer]') || document;
      this.results = scope.querySelector('[data-predictive-results]');
      this.status = scope.querySelector('[data-predictive-status]');
      this.controller = null;
      if (!this.input || !this.results) return;

      const run = window.Theme.debounce(() => this.search(this.input.value), 250);
      this.input.addEventListener('input', run);

      this.input.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
          const first = this.links()[0];
          if (first) {
            event.preventDefault();
            first.focus();
          }
        }
      });

      this.results.addEventListener('keydown', (event) => {
        const links = this.links();
        const index = links.indexOf(document.activeElement);
        if (event.key === 'ArrowDown' && index > -1) {
          event.preventDefault();
          (links[index + 1] || links[0]).focus();
        } else if (event.key === 'ArrowUp' && index > -1) {
          event.preventDefault();
          if (index === 0) this.input.focus();
          else links[index - 1].focus();
        } else if (event.key === 'Escape') {
          event.stopPropagation();
          this.input.focus();
        }
      });
    }

    links() {
      return Array.from(this.results.querySelectorAll('a'));
    }

    async search(value) {
      const term = value.trim();
      if (this.controller) this.controller.abort();

      if (!term) {
        this.results.hidden = true;
        this.results.innerHTML = '';
        this.status.textContent = '';
        return;
      }

      this.controller = new AbortController();
      const params = new URLSearchParams({
        q: term,
        'resources[type]': 'product,collection,query,page',
        'resources[limit]': '4',
        'resources[limit_scope]': 'each',
        section_id: 'predictive-search',
      });

      try {
        this.status.textContent = (window.themeStrings || {}).searchLoading || '';
        const response = await fetch(`${window.routes.predictive_search_url}?${params}`, {
          signal: this.controller.signal,
        });
        if (!response.ok) throw new Error(String(response.status));
        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const content = doc.querySelector('#shopify-section-predictive-search');
        this.results.innerHTML = content ? content.innerHTML : '';
        this.results.hidden = !this.results.innerHTML.trim();

        const count = this.results.querySelector('[data-predictive-count]');
        this.status.textContent = count ? count.dataset.text : '';
      } catch (error) {
        if (error.name === 'AbortError') return;
        this.results.hidden = true;
        this.status.textContent = '';
      }
    }
  }

  const init = (root = document) => {
    root.querySelectorAll('[data-predictive-search]').forEach((form) => {
      if (form.dataset.predictiveReady) return;
      form.dataset.predictiveReady = 'true';
      new PredictiveSearch(form);
    });
  };

  document.addEventListener('shopify:section:load', (event) => init(event.target));
  init();
})();
