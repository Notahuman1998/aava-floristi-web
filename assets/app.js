/* Aava Floristi & Spa - Progressive Interaction Controller
 * Handles bilingual EN/FI state, light/dark mode toggle, IntersectionObserver reveals,
 * category filtering, spa booking pre-fill, Helsinki live hours, mobile drawer, and form states.
 * Uses IntersectionObserver exclusively for scroll reveals with zero scroll listeners.
 */

(function () {
  'use strict';

  const STORAGE_LANG = 'aava-lang';
  const STORAGE_THEME = 'aava-theme';
  let currentLang = 'en';

  const COPY = {
    en: {
      pageTitle: 'Aava Floristi & Spa | Flowers, Plants, Nails & Wellness in Finland',
      openNow: 'Open now',
      closedNow: 'Closed now',
      submitting: 'Sending...',
      submitIdle: 'Send Request',
      errName: 'Please enter your name.',
      errPhone: 'Please enter a valid phone number.',
      errMessage: 'Please share a brief note about your bouquet or appointment.',
      successDemo: 'Thank you! Your request has been recorded in this preview. Ready to connect to store Email or WhatsApp.',
      themeToDark: 'Switch to dark mode',
      themeToLight: 'Switch to light mode',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
      selectedPrefill: {
        'gel-nails': 'Interested in Gel Nails / Extensions (55€ - 75€). Preferred day/time: ',
        'gel-manicure': 'Interested in Gel Polish Manicure (40€ - 50€). Preferred day/time: ',
        'spa-pedicure': 'Interested in Spa Pedicure (55€). Preferred day/time: ',
        'spa-massage': 'Interested in Relaxing Spa Massage (45€ / 45 min). Preferred day/time: '
      }
    },
    fi: {
      pageTitle: 'Aava Floristi & Spa | Kukkakauppa, Kynnet & Hyvinvointi',
      openNow: 'Avoinna nyt',
      closedNow: 'Suljettu nyt',
      submitting: 'Lähetetään...',
      submitIdle: 'Lähetä pyyntö',
      errName: 'Kirjoita nimesi.',
      errPhone: 'Kirjoita toimiva puhelinnumero.',
      errMessage: 'Kerro lyhyesti kukka- tai ajanvaraustoiveestasi.',
      successDemo: 'Kiitos! Pyyntösi tallennettiin esikatselussa. Valmis yhdistettäväksi myymälän sähköpostiin tai WhatsAppiin.',
      themeToDark: 'Vaihda tummaan tilaan',
      themeToLight: 'Vaihda vaaleaan tilaan',
      menuOpen: 'Avaa valikko',
      menuClose: 'Sulje valikko',
      selectedPrefill: {
        'gel-nails': 'Kiinnostunut: Rakennekynnet / Geelikynnet (55€ - 75€). Toivottu päivä ja aika: ',
        'gel-manicure': 'Kiinnostunut: Kestolakkaus / Manikyyri (40€ - 50€). Toivottu päivä ja aika: ',
        'spa-pedicure': 'Kiinnostunut: Rentouttava Jalkahoito (55€). Toivottu päivä ja aika: ',
        'spa-massage': 'Kiinnostunut: Rentouttava Hieronta (45€ / 45 min). Toivottu päivä ja aika: '
      }
    }
  };

  /* ------------------------------------------------------------------------
   * 1. Language Switcher (EN / FI)
   * ------------------------------------------------------------------------ */
  function applyLanguage(lang) {
    currentLang = lang === 'fi' ? 'fi' : 'en';
    document.documentElement.lang = currentLang;
    document.title = COPY[currentLang].pageTitle;

    try {
      localStorage.setItem(STORAGE_LANG, currentLang);
    } catch (_) {}

    document.querySelectorAll('[data-en]').forEach(function (el) {
      var text = el.getAttribute('data-' + currentLang);
      if (text !== null) {
        el.textContent = text;
      }
    });

    document.querySelectorAll('[data-placeholder-en]').forEach(function (el) {
      var ph = el.getAttribute('data-placeholder-' + currentLang);
      if (ph !== null) {
        el.setAttribute('placeholder', ph);
      }
    });

    var btnEn = document.getElementById('btn-en');
    var btnFi = document.getElementById('btn-fi');
    if (btnEn && btnFi) {
      btnEn.setAttribute('aria-pressed', String(currentLang === 'en'));
      btnFi.setAttribute('aria-pressed', String(currentLang === 'fi'));
    }

    updateShopLiveStatus();
    updateThemeButtonLabel();
  }

  window.toggleLang = applyLanguage;

  /* ------------------------------------------------------------------------
   * 2. Dual-Mode Theme Switcher (Respects prefers-color-scheme + manual toggle)
   * ------------------------------------------------------------------------ */
  function getEffectiveTheme() {
    var explicit = document.documentElement.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function updateThemeButtonLabel() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var isDark = getEffectiveTheme() === 'dark';
    btn.setAttribute('aria-label', isDark ? COPY[currentLang].themeToLight : COPY[currentLang].themeToDark);
    btn.setAttribute('aria-pressed', String(isDark));
  }

  function toggleTheme() {
    var next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_THEME, next);
    } catch (_) {}
    updateThemeButtonLabel();
  }

  /* ------------------------------------------------------------------------
   * 3. Mobile Navigation Drawer
   * ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var btn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-drawer');
    if (!btn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? COPY[currentLang].menuClose : COPY[currentLang].menuOpen);
      var iconUse = btn.querySelector('use');
      if (iconUse) {
        iconUse.setAttribute('href', open ? '#ph-x' : '#ph-list');
      }
      document.body.style.overflow = open ? 'hidden' : '';
    }

    btn.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 4. Flower Category Filter (Responsive Bento State + Empty Fallback)
   * ------------------------------------------------------------------------ */
  function filterItems(category) {
    var grid = document.getElementById('flower-grid');
    var cards = document.querySelectorAll('.flower-card');
    var buttons = document.querySelectorAll('.filter-btn');
    var emptyState = document.getElementById('flower-empty');
    if (!grid) return;

    buttons.forEach(function (btn) {
      var active = btn.dataset.target === category;
      btn.setAttribute('aria-pressed', String(active));
    });

    var visibleCount = 0;
    cards.forEach(function (card) {
      var cats = (card.dataset.category || '').split(' ');
      var match = category === 'all' || cats.indexOf(category) !== -1;
      card.classList.toggle('is-hidden', !match);
      if (match) {
        visibleCount += 1;
        card.classList.add('is-revealed');
      }
    });

    grid.classList.toggle('is-filtered', category !== 'all');
    if (emptyState) {
      emptyState.classList.toggle('is-visible', visibleCount === 0);
    }
  }

  window.filterItems = filterItems;

  /* ------------------------------------------------------------------------
   * 5. Spa Treatment Quick-Select -> Pre-fills Inquiry Form & Scrolls Smoothly
   * ------------------------------------------------------------------------ */
  function initSpaQuickSelect() {
    var selectEl = document.getElementById('inquiry-service');
    var messageEl = document.getElementById('inquiry-message');
    var visitSection = document.getElementById('visit');
    if (!selectEl || !messageEl) return;

    document.querySelectorAll('[data-select-treatment]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var serviceVal = btn.getAttribute('data-service-option');
        var treatmentKey = btn.getAttribute('data-select-treatment');

        if (serviceVal) {
          selectEl.value = serviceVal;
          selectEl.classList.add('is-highlighted');
          window.setTimeout(function () {
            selectEl.classList.remove('is-highlighted');
          }, 1600);
        }

        if (treatmentKey && COPY[currentLang].selectedPrefill[treatmentKey]) {
          messageEl.value = COPY[currentLang].selectedPrefill[treatmentKey];
        }

        if (visitSection) {
          visitSection.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
        window.setTimeout(function () {
          messageEl.focus();
        }, 420);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 6. Live Helsinki Opening Hours Semantic Indicator
   * ------------------------------------------------------------------------ */
  function updateShopLiveStatus() {
    var badge = document.getElementById('live-hours-status');
    var textEl = document.getElementById('live-hours-text');
    if (!badge || !textEl) return;

    try {
      var now = new Date();
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Helsinki',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      var weekday = '';
      var hour = 0;
      var minute = 0;
      parts.forEach(function (p) {
        if (p.type === 'weekday') weekday = p.value;
        if (p.type === 'hour') hour = parseInt(p.value, 10);
        if (p.type === 'minute') minute = parseInt(p.value, 10);
      });

      var mins = hour * 60 + minute;
      var isOpen = false;
      if (weekday === 'Sat') {
        isOpen = mins >= 10 * 60 && mins < 16 * 60;
      } else if (weekday === 'Sun') {
        isOpen = mins >= 11 * 60 && mins < 15 * 60;
      } else {
        isOpen = mins >= 9 * 60 + 30 && mins < 18 * 60;
      }

      badge.classList.toggle('is-open', isOpen);
      textEl.textContent = isOpen ? COPY[currentLang].openNow : COPY[currentLang].closedNow;
    } catch (_) {
      badge.style.display = 'none';
    }
  }

  /* ------------------------------------------------------------------------
   * 7. Accessible Inquiry Form (Inline Validation, Loading & Success States)
   * ------------------------------------------------------------------------ */
  function initForm() {
    var form = document.getElementById('inquiry-form');
    if (!form) return;

    var nameInput = document.getElementById('inquiry-name');
    var phoneInput = document.getElementById('inquiry-phone');
    var messageInput = document.getElementById('inquiry-message');
    var submitBtn = document.getElementById('form-submit-btn');
    var submitLabel = document.getElementById('form-submit-label');
    var feedback = document.getElementById('form-feedback');
    var feedbackText = document.getElementById('form-feedback-text');

    function setFieldError(input, errId, msg) {
      var errEl = document.getElementById(errId);
      if (!errEl) return;
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        errEl.textContent = msg;
        errEl.classList.add('is-visible');
      } else {
        input.removeAttribute('aria-invalid');
        errEl.textContent = '';
        errEl.classList.remove('is-visible');
      }
    }

    [
      [nameInput, 'err-name'],
      [phoneInput, 'err-phone'],
      [messageInput, 'err-message']
    ].forEach(function (pair) {
      pair[0].addEventListener('input', function () {
        setFieldError(pair[0], pair[1], '');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      if (!nameInput.value.trim()) {
        setFieldError(nameInput, 'err-name', COPY[currentLang].errName);
        valid = false;
      } else {
        setFieldError(nameInput, 'err-name', '');
      }

      var phoneVal = phoneInput.value.trim();
      if (!phoneVal || phoneVal.replace(/[^0-9+]/g, '').length < 6) {
        setFieldError(phoneInput, 'err-phone', COPY[currentLang].errPhone);
        valid = false;
      } else {
        setFieldError(phoneInput, 'err-phone', '');
      }

      if (!messageInput.value.trim()) {
        setFieldError(messageInput, 'err-message', COPY[currentLang].errMessage);
        valid = false;
      } else {
        setFieldError(messageInput, 'err-message', '');
      }

      if (!valid) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Brief tactile loading state before confirmation
      submitBtn.disabled = true;
      submitLabel.textContent = COPY[currentLang].submitting;
      feedback.classList.remove('is-visible', 'is-error');

      window.setTimeout(function () {
        submitBtn.disabled = false;
        submitLabel.textContent = COPY[currentLang].submitIdle;
        feedbackText.textContent = COPY[currentLang].successDemo;
        feedback.classList.add('is-visible');
        form.reset();
      }, 420);
    });
  }

  /* ------------------------------------------------------------------------
   * 8. Scroll-Reveal Choreography via IntersectionObserver (Zero scroll events)
   * ------------------------------------------------------------------------ */
  function initScrollReveals() {
    var nodes = document.querySelectorAll('[data-reveal]');
    if (!nodes.length) return;

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      nodes.forEach(function (n) {
        n.classList.add('is-revealed');
      });
      return;
    }

    document.documentElement.classList.add('js-ready');

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    nodes.forEach(function (node) {
      observer.observe(node);
    });
  }

  /* ------------------------------------------------------------------------
   * Bootstrap on DOMContentLoaded
   * ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    var savedLang = 'en';
    try {
      var params = new URLSearchParams(window.location.search);
      var urlLang = params.get('lang');
      savedLang = (urlLang === 'fi' || urlLang === 'en') ? urlLang : (localStorage.getItem(STORAGE_LANG) || 'en');
    } catch (_) {}

    applyLanguage(savedLang);

    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }

    var btnEn = document.getElementById('btn-en');
    var btnFi = document.getElementById('btn-fi');
    if (btnEn) btnEn.addEventListener('click', function () { applyLanguage('en'); });
    if (btnFi) btnFi.addEventListener('click', function () { applyLanguage('fi'); });

    document.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterItems(btn.dataset.target);
      });
    });

    var resetFilterBtn = document.getElementById('reset-filter-btn');
    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', function () {
        filterItems('all');
      });
    }

    initMobileMenu();
    initSpaQuickSelect();
    initForm();
    initScrollReveals();
  });
})();
