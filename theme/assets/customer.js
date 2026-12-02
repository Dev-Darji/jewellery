/* Customer accounts: address form toggles, country/province selects, address deletion. */
(() => {
  const parseProvinces = (option) => {
    if (!option || !option.dataset.provinces) return [];
    try {
      return JSON.parse(option.dataset.provinces);
    } catch (error) {
      return [];
    }
  };

  const initCountrySelect = (select) => {
    const provinceSelect = document.getElementById(select.dataset.provinceTarget);
    const provinceWrap = provinceSelect ? provinceSelect.closest('[data-province-wrap]') : null;

    if (select.dataset.default) {
      const match = Array.from(select.options).find((option) => option.value === select.dataset.default);
      if (match) select.value = match.value;
    }

    const update = (useDefault) => {
      if (!provinceSelect) return;
      const provinces = parseProvinces(select.options[select.selectedIndex]);
      provinceSelect.replaceChildren(...provinces.map(([value, label]) => new Option(label, value)));
      if (provinceWrap) provinceWrap.hidden = provinces.length === 0;
      provinceSelect.disabled = provinces.length === 0;
      if (useDefault && provinceSelect.dataset.default) {
        const match = provinces.find(([value]) => value === provinceSelect.dataset.default);
        if (match) provinceSelect.value = match[0];
      }
    };

    update(true);
    select.addEventListener('change', () => update(false));
  };

  const initToggles = () => {
    document.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-address-toggle]');
      if (!toggle) return;
      const target = document.getElementById(toggle.getAttribute('aria-controls'));
      if (!target) return;
      const open = target.hidden;
      target.hidden = !open;
      document
        .querySelectorAll(`[data-address-toggle][aria-controls="${target.id}"]`)
        .forEach((button) => button.setAttribute('aria-expanded', String(open)));
      if (open) {
        const field = target.querySelector('input:not([type="hidden"]), select');
        if (field) field.focus();
      } else if (target.contains(toggle)) {
        const opener = Array.from(document.querySelectorAll('[data-address-toggle]')).find(
          (button) => button.getAttribute('aria-controls') === target.id && !target.contains(button)
        );
        if (opener) opener.focus();
      }
    });
  };

  const initDelete = () => {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-address-delete]');
      if (!button) return;
      if (!window.confirm(button.dataset.confirm || '')) return;
      const form = document.createElement('form');
      form.method = 'post';
      form.action = button.dataset.url;
      form.hidden = true;
      const method = document.createElement('input');
      method.type = 'hidden';
      method.name = '_method';
      method.value = 'delete';
      form.append(method);
      document.body.append(form);
      form.submit();
    });
  };

  const init = () => {
    document.querySelectorAll('[data-country-select]').forEach(initCountrySelect);
    initToggles();
    initDelete();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
