/*
  Product page: media gallery with thumbnails, lightbox with zoom, variant picker, AJAX add to bag.
  Variant changes re-render price, picker, buttons and SKU through the Section Rendering API,
  so prices are always formatted by Shopify (no money formatting in JS).
*/
(() => {
  'use strict';

  const strings = window.themeStrings || {};
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Lightbox (native <dialog>: focus trap, Escape and inert page come built in) ---------- */
  class Lightbox {
    constructor(dialog) {
      this.dialog = dialog;
      this.items = Array.from(dialog.querySelectorAll('[data-lightbox-item]'));
      this.counter = dialog.querySelector('[data-lightbox-counter]');
      this.index = 0;
      this.opener = null;

      dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => this.close());
      dialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => this.show(this.index - 1));
      dialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => this.show(this.index + 1));

      dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') this.show(this.index - 1);
        if (event.key === 'ArrowRight') this.show(this.index + 1);
      });

      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
          this.close();
          return;
        }
        const zoom = event.target.closest('[data-lightbox-zoom]');
        if (zoom) this.toggleZoom(zoom, event);
      });

      dialog.addEventListener('mousemove', (event) => {
        const zoom = event.target.closest('[data-lightbox-zoom].is-zoomed');
        if (zoom) this.pan(zoom, event);
      });

      dialog.addEventListener('close', () => {
        this.resetZoom();
        window.Theme.unlockScroll();
        if (this.opener && document.contains(this.opener)) this.opener.focus({ preventScroll: true });
      });
    }

    open(index, opener) {
      if (!this.items.length) return;
      this.opener = opener;
      this.show(index);
      this.dialog.showModal();
      window.Theme.lockScroll();
    }

    close() {
      if (this.dialog.open) this.dialog.close();
    }

    show(index) {
      const count = this.items.length;
      this.index = (index + count) % count;
      this.resetZoom();
      this.items.forEach((item, i) => {
        item.hidden = i !== this.index;
      });
      if (this.counter) this.counter.textContent = `${this.index + 1} / ${count}`;
    }

    toggleZoom(button, event) {
      const zoomed = button.classList.toggle('is-zoomed');
      button.setAttribute('aria-pressed', String(zoomed));
      if (!zoomed) {
        this.resetZoom();
        return;
      }
      // Keyboard activation has no pointer position: zoom into the centre.
      if (event.detail === 0) {
        button.querySelector('img').style.transformOrigin = '50% 50%';
      } else {
        this.pan(button, event);
      }
    }

    pan(button, event) {
      const rect = button.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      button.querySelector('img').style.transformOrigin = `${x}% ${y}%`;
    }

    resetZoom() {
      this.dialog.querySelectorAll('[data-lightbox-zoom]').forEach((button) => {
        button.classList.remove('is-zoomed');
        button.setAttribute('aria-pressed', 'false');
        const img = button.querySelector('img');
        if (img) img.style.transformOrigin = '';
      });
    }
  }

  /* ---------- Gallery ---------- */
  class Gallery {
    constructor(root, lightboxEl) {
      this.root = root;
      this.track = root.querySelector('[data-gallery-track]');
      this.slides = Array.from(root.querySelectorAll('[data-gallery-slide]'));
      this.thumbs = Array.from(root.querySelectorAll('[data-gallery-thumb]'));
      this.lightbox = lightboxEl ? new Lightbox(lightboxEl) : null;
      this.current = 0;

      this.thumbs.forEach((thumb) => {
        thumb.addEventListener('click', () => this.goTo(Number(thumb.dataset.galleryThumb)));
      });

      let timer;
      this.track.addEventListener(
        'scroll',
        () => {
          clearTimeout(timer);
          timer = setTimeout(() => this.sync(), 80);
        },
        { passive: true }
      );

      root.addEventListener('click', (event) => {
        const opener = event.target.closest('[data-lightbox-open]');
        if (opener && this.lightbox) this.lightbox.open(Number(opener.dataset.lightboxOpen), opener);
      });
    }

    goTo(index) {
      const slide = this.slides[index];
      if (!slide) return;
      this.track.scrollTo({ left: slide.offsetLeft, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      this.setCurrent(index);
    }

    goToMedia(mediaId) {
      const index = this.slides.findIndex((slide) => slide.dataset.mediaId === String(mediaId));
      if (index >= 0) this.goTo(index);
    }

    sync() {
      if (!this.track.clientWidth) return;
      this.setCurrent(Math.round(this.track.scrollLeft / this.track.clientWidth));
    }

    setCurrent(index) {
      this.current = index;
      this.thumbs.forEach((thumb, i) => {
        if (i === index) thumb.setAttribute('aria-current', 'true');
        else thumb.removeAttribute('aria-current');
      });
    }
  }

  /* ---------- Product section ---------- */
  class ProductSection {
    constructor(root) {
      this.root = root;
      this.sectionId = root.dataset.sectionId;
      this.productUrl = root.dataset.productUrl;
      this.form = root.querySelector('[data-product-form]');
      this.requestId = 0;

      const variantsJson = root.querySelector('[data-variants-json]');
      this.variants = variantsJson ? JSON.parse(variantsJson.textContent) : [];

      const galleryEl = root.querySelector('[data-gallery]');
      this.gallery = galleryEl ? new Gallery(galleryEl, root.querySelector('[data-lightbox]')) : null;

      root.addEventListener('change', (event) => {
        if (event.target.matches('[data-option-input]')) this.onOptionChange();
      });

      if (this.form) this.form.addEventListener('submit', (event) => this.onSubmit(event));
    }

    selectedOptions() {
      return Array.from(this.root.querySelectorAll('[data-option-group]')).map((group) => {
        const checked = group.querySelector('input:checked');
        if (checked) return checked.value;
        const select = group.querySelector('select');
        return select ? select.value : null;
      });
    }

    onOptionChange() {
      const options = this.selectedOptions();
      const variant = this.variants.find((v) => v.options.every((value, i) => value === options[i]));
      const idInput = this.root.querySelector('[data-variant-id]');
      const button = this.root.querySelector('[data-add-to-cart]');

      if (!variant) {
        if (idInput) idInput.disabled = true;
        if (button) {
          button.disabled = true;
          button.textContent = button.dataset.unavailableText;
        }
        return;
      }

      if (idInput) {
        idInput.value = variant.id;
        idInput.disabled = false;
      }
      window.history.replaceState({}, '', `${this.productUrl}?variant=${variant.id}`);
      if (variant.featured_media && this.gallery) this.gallery.goToMedia(variant.featured_media.id);
      this.renderVariant(variant.id);
    }

    async renderVariant(variantId) {
      const requestId = ++this.requestId;
      try {
        const doc = await window.Theme.fetchSection(`${this.productUrl}?variant=${variantId}`, this.sectionId);
        if (requestId !== this.requestId) return;
        const fresh = doc.querySelector('[data-product]');
        if (!fresh) return;

        const focusedId = this.root.contains(document.activeElement) ? document.activeElement.id : null;
        ['[data-product-price]', '[data-variant-picker]', '[data-buy-buttons]', '[data-product-sku]'].forEach(
          (selector) => {
            const current = this.root.querySelector(selector);
            const next = fresh.querySelector(selector);
            if (current && next) current.replaceWith(next);
          }
        );
        if (focusedId) document.getElementById(focusedId)?.focus({ preventScroll: true });
      } catch (error) {
        // Network issue: the hidden variant id is already correct, so adding to bag still works.
      }
    }

    async onSubmit(event) {
      event.preventDefault();
      const button = this.root.querySelector('[data-add-to-cart]');
      if (!button || button.disabled) return;

      const message = this.root.querySelector('[data-form-message]');
      message.className = 'product-form__message';
      message.textContent = '';

      const label = button.textContent;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.textContent = button.dataset.loadingText;

      try {
        await window.Theme.cart.add(new FormData(this.form));
        const hasDrawer = document.getElementById('CartDrawer') && this.root.dataset.cartType === 'drawer';
        if (hasDrawer) {
          window.Theme.openDrawer('CartDrawer', button);
        } else {
          message.classList.add('is-success');
          message.innerHTML = `${strings.added} <a class="link" href="${window.routes.cart_url}">${strings.viewCart}</a>`;
        }
      } catch (error) {
        message.classList.add('is-error');
        message.textContent = error.message || strings.cartError;
      } finally {
        const current = this.root.querySelector('[data-add-to-cart]') || button;
        current.disabled = false;
        current.removeAttribute('aria-busy');
        current.textContent = label;
      }
    }
  }

  const init = (root = document) => {
    root.querySelectorAll('[data-product]').forEach((el) => {
      if (el.dataset.productReady) return;
      el.dataset.productReady = 'true';
      new ProductSection(el);
    });
  };

  document.addEventListener('shopify:section:load', (event) => init(event.target));
  init();
})();
