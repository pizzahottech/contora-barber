(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ready');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -6% 0px'
      }
    );

    revealElements.forEach((element) => observer.observe(element));
  }

  const copyButtons = Array.from(document.querySelectorAll('.copy-btn[data-copy]'));
  const statusRegion = document.getElementById('copy-status');

  function announce(message) {
    if (!statusRegion) return;
    statusRegion.textContent = '';
    window.requestAnimationFrame(() => {
      statusRegion.textContent = message;
    });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall through to the legacy copy path.
      }
    }

    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.setAttribute('aria-hidden', 'true');
    helper.style.position = 'fixed';
    helper.style.top = '0';
    helper.style.left = '-9999px';
    helper.style.opacity = '0';
    document.body.appendChild(helper);

    const previouslyFocused = document.activeElement;
    helper.focus({ preventScroll: true });
    helper.select();
    helper.setSelectionRange(0, helper.value.length);

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }

    helper.remove();

    if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
      previouslyFocused.focus({ preventScroll: true });
    }

    return copied;
  }

  copyButtons.forEach((button) => {
    const originalText = button.textContent.trim();
    const originalLabel = button.getAttribute('aria-label') || originalText;
    const masterName = button.dataset.name || '';
    let resetTimer = 0;

    button.addEventListener('click', async () => {
      const phone = button.dataset.copy || '';
      const copied = await copyText(phone);

      window.clearTimeout(resetTimer);

      button.classList.toggle('is-copied', copied);
      button.classList.toggle('is-error', !copied);
      button.textContent = copied ? 'СКОПІЙОВАНО' : 'НЕ ВДАЛОСЯ';
      button.setAttribute(
        'aria-label',
        copied
          ? masterName
            ? `Номер ${masterName} скопійовано`
            : 'Номер скопійовано'
          : 'Не вдалося скопіювати номер'
      );

      announce(
        copied
          ? masterName
            ? `Номер ${masterName} скопійовано.`
            : 'Номер скопійовано.'
          : `Не вдалося скопіювати. Номер: ${phone}`
      );

      resetTimer = window.setTimeout(() => {
        button.textContent = originalText;
        button.setAttribute('aria-label', originalLabel);
        button.classList.remove('is-copied', 'is-error');
        resetTimer = 0;
      }, 1500);
    });
  });
})();
