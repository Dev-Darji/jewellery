/*
  Minimal accessible slider for scroll-snap tracks.
  Markup: [data-slider] > [data-slider-track] > [data-slider-slide]
          optional [data-slider-prev], [data-slider-next], [data-slider-status]
  Works without JS (swipe/scroll); JS adds arrows, keyboard (Left/Right) and a live status.
*/
(() => {
  'use strict';

  function initSlider(root) {
    if (root.dataset.sliderReady) return;
    root.dataset.sliderReady = 'true';

    const track = root.querySelector('[data-slider-track]');
    const slides = Array.from(root.querySelectorAll('[data-slider-slide]'));
    const prev = root.querySelector('[data-slider-prev]');
    const next = root.querySelector('[data-slider-next]');
    const status = root.querySelector('[data-slider-status]');
    if (!track || slides.length < 2) return;

    let current = 0;

    const update = () => {
      const index = Math.round(track.scrollLeft / track.clientWidth);
      current = Math.max(0, Math.min(slides.length - 1, index));
      if (prev) prev.disabled = current === 0;
      if (next) next.disabled = current === slides.length - 1;
      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', String(i !== current));
        slide.inert = i !== current;
      });
      if (status) status.textContent = slides[current].getAttribute('aria-label');
    };

    const goTo = (index) => {
      const target = Math.max(0, Math.min(slides.length - 1, index));
      track.scrollTo({ left: target * track.clientWidth });
    };

    let timer;
    track.addEventListener('scroll', () => {
      clearTimeout(timer);
      timer = setTimeout(update, 80);
    });

    if (prev) prev.addEventListener('click', () => goTo(current - 1));
    if (next) next.addEventListener('click', () => goTo(current + 1));

    root.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(current - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(current + 1);
      }
    });

    window.addEventListener('resize', () => goTo(current));
    update();
  }

  const initAll = (root = document) => root.querySelectorAll('[data-slider]').forEach(initSlider);

  document.addEventListener('shopify:section:load', (event) => initAll(event.target));
  document.addEventListener('shopify:block:select', (event) => {
    const slide = event.target.closest('[data-slider-slide]');
    const track = slide && slide.closest('[data-slider-track]');
    if (track) track.scrollTo({ left: slide.offsetLeft - track.offsetLeft });
  });

  initAll();
})();
