/*
  Contact form validation: required fields, valid email, 10-digit Indian mobile number.
  Errors are shown under each field (aria-invalid + aria-describedby) and summarised in an
  aria-live region. Valid forms submit natively to Shopify; theme.js then shows "Sending...".
*/
(() => {
  'use strict';

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // Optional +91 / 91 / 0 prefix, then a 10-digit mobile number starting 6 to 9.
  const INDIAN_MOBILE = /^(?:\+?91|0)?[6-9]\d{9}$/;

  const rules = {
    name: (value) => value.trim().length >= 2,
    email: (value) => EMAIL.test(value.trim()),
    phone: (value) => INDIAN_MOBILE.test(value.replace(/[\s\-()]/g, '')),
    body: (value) => value.trim().length >= 10,
  };

  class ContactForm {
    constructor(form) {
      this.form = form;
      this.status = form.querySelector('[data-contact-status]');
      this.fields = Array.from(form.querySelectorAll('[data-validate]'));
      this.attempted = false;

      form.addEventListener('submit', (event) => {
        this.attempted = true;
        const invalid = this.fields.filter((field) => !this.validate(field));
        if (!invalid.length) return;

        event.preventDefault();
        this.status.innerHTML = '';
        const message = document.createElement('p');
        message.className = 'form-message form-message--error';
        message.textContent = form.dataset.errorSummary || '';
        this.status.appendChild(message);
        invalid[0].focus();
      });

      this.fields.forEach((field) => {
        field.addEventListener('blur', () => {
          if (this.attempted || field.value) this.validate(field);
        });
        field.addEventListener('input', () => {
          if (field.getAttribute('aria-invalid') === 'true') this.validate(field);
        });
      });

      // After a server response, move focus to the message so screen readers announce it.
      const serverMessage = form.querySelector('[data-contact-success], [data-contact-server-error]');
      if (serverMessage) serverMessage.focus();
    }

    validate(field) {
      const rule = rules[field.dataset.validate];
      const valid = rule ? rule(field.value) : true;
      const error = this.form.querySelector(`#${field.id}-error`);
      const hint = this.form.querySelector(`#${field.id}-hint`);
      const describedBy = [hint && hint.id, !valid && error && error.id].filter(Boolean).join(' ');

      field.setAttribute('aria-invalid', String(!valid));
      if (describedBy) field.setAttribute('aria-describedby', describedBy);
      else field.removeAttribute('aria-describedby');

      if (error) {
        error.textContent = valid ? '' : this.form.dataset[`error${this.capitalize(field.dataset.validate)}`] || '';
        error.hidden = valid;
      }
      return valid;
    }

    capitalize(value) {
      return value.charAt(0).toUpperCase() + value.slice(1);
    }
  }

  const init = (root = document) => {
    root.querySelectorAll('[data-contact-form]').forEach((form) => {
      if (form.dataset.contactReady) return;
      form.dataset.contactReady = 'true';
      new ContactForm(form);
    });
  };

  document.addEventListener('shopify:section:load', (event) => init(event.target));
  init();
})();
