/* Aava Floristi & Spa - Studio Menu Folio Interactive Controller
 * Hydrates editable content from Pages CMS data/*.json files (with offline fallback),
 * manages the 2-in-1 Gift Card Composer, EN/FI bilingual state, toggleable
 * Campaign Pop-up, live Helsinki hours, floral category filtering, and form states.
 */

(function () {
  'use strict';

  // Only an explicit click on EN / FI / VI is remembered. The old 'aava-lang' key was saved on
  // every visit, so it is ignored to let Finnish become the default for returning visitors too.
  var STORAGE_LANG = 'aava-lang-choice';
  var STORAGE_THEME = 'aava-theme-v3';
  var SESSION_POPUP_DISMISSED = 'aava-campaign-dismissed';
  var SESSION_BANNER_DISMISSED = 'aava-banner-dismissed';
  var ASSET_BASE = (document.body && document.body.getAttribute('data-base')) || '.';
  var HOME_PAGE_URL = ASSET_BASE === '..' ? '../index.html' : 'index.html';
  var NAILS_PAGE_URL = ASSET_BASE === '..' ? './' : './nails/';

  var currentLang = 'fi';
  var siteData = window.AAVA_FALLBACK_CONTENT || null;
  var activeFolioTab = 'bouquets';
  var activeFlowerCategory = 'all';
  var activeNailCategory = 'all';
  var activeSpaMenuTab = (document.body && document.body.getAttribute('data-page') === 'nails') ? 'kadet-kynnet' : 'overview';
  var activePanelMode = 'booking';
  var activeWhatsAppMessage = '';
  var lastGiftTotal = null;

  function getMotion() {
    return window.__AAVA_MOTION__ || null;
  }

  // Interface labels and message templates live in data/texts.json ("ui") so the
  // owner can edit them. syncUiCopy() rebuilds this lookup whenever texts load or change.
  var UI_COPY = { en: {}, fi: {}, vi: {} };

  function t(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[currentLang] || obj.fi || obj.en || '';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveImagePath(src) {
    if (!src) return '';
    var trimmed = String(src).trim();
    if (/^(https?:)?\/\//i.test(trimmed) || trimmed.indexOf('data:') === 0) return trimmed;
    if (trimmed.charAt(0) === '/') return ASSET_BASE + trimmed;
    return trimmed;
  }

  function derivePhoneHref(display, fallback) {
    var cleaned = String(display || '').replace(/[^0-9+]/g, '');
    if (cleaned.length >= 5) return 'tel:' + cleaned;
    return fallback || '#visit';
  }

  function getWhatsAppNumber() {
    var explicit = siteData && siteData.meta && siteData.meta.whatsappNumber
      ? String(siteData.meta.whatsappNumber).replace(/[^0-9]/g, '')
      : '';
    if (explicit.length >= 6) return explicit;
    var fromPhone = siteData && siteData.meta && siteData.meta.phoneDisplay
      ? String(siteData.meta.phoneDisplay).replace(/[^0-9]/g, '')
      : '';
    return fromPhone.length >= 6 ? fromPhone : '358413191686';
  }

  function buildWhatsAppUrl(text) {
    var base = 'https://wa.me/' + encodeURIComponent(getWhatsAppNumber());
    return text ? (base + '?text=' + encodeURIComponent(text)) : base;
  }

  function getTimmaUrl() {
    return (siteData && siteData.meta && siteData.meta.timmaUrl) || 'https://timma.fi/yritys/aava-floristi-sincere-9-master';
  }

  function getTimmaEmbedUrl() {
    var raw = siteData && siteData.meta && siteData.meta.timmaEmbedUrl
      ? String(siteData.meta.timmaEmbedUrl).trim()
      : '';
    return /^https:\/\/varaa\.timma\.fi\//i.test(raw) ? raw : '';
  }

  function safeItemId(item, prefix, idx) {
    if (item && item.id && String(item.id).trim()) return String(item.id).trim();
    return prefix + '-' + idx;
  }

  function formatHoursRange(row) {
    if (!row) return '';
    if (row.time && String(row.time).trim()) return String(row.time).trim();
    if (row.open && row.close) return row.open + ' - ' + row.close;
    return '';
  }

  /* ------------------------------------------------------------------------
   * 1. Load Editable Pages CMS data/*.json (Live on HTTP, Fallback on file://)
   * ------------------------------------------------------------------------ */
  function fetchJsonFile(path) {
    return window.fetch(path, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
  }

  function loadSiteContent() {
    if (window.location.protocol === 'file:' || typeof window.fetch !== 'function') {
      return Promise.resolve(siteData);
    }
    return Promise.all([
      fetchJsonFile(ASSET_BASE + '/data/shop.json'),
      fetchJsonFile(ASSET_BASE + '/data/campaign.json'),
      fetchJsonFile(ASSET_BASE + '/data/flowers.json'),
      fetchJsonFile(ASSET_BASE + '/data/spa.json'),
      fetchJsonFile(ASSET_BASE + '/data/food.json'),
      fetchJsonFile(ASSET_BASE + '/data/gift-story.json'),
      fetchJsonFile(ASSET_BASE + '/data/texts.json')
    ])
      .then(function (parts) {
        var shop = parts[0] || {};
        var campaign = parts[1] || {};
        var flowersData = parts[2] || {};
        var spa = parts[3] || {};
        var food = parts[4] || { photos: [], items: [] };
        var giftStory = parts[5] || {};
        var texts = parts[6] || {};
        siteData = {
          meta: shop,
          campaignPopup: campaign,
          folioTabs: flowersData.folioTabs || [],
          flowers: flowersData.items || [],
          spa: spa,
          food: food,
          giftBuilder: giftStory.giftBuilder || { bouquets: [], treatments: [] },
          story: giftStory.story || {},
          texts: { page: texts.page || {}, ui: texts.ui || {} }
        };
        return siteData;
      })
      .catch(function () {
        return siteData;
      });
  }

  /* ------------------------------------------------------------------------
   * 2. Render Dynamic CMS-Backed Sections from data/*.json
   * ------------------------------------------------------------------------ */
  function renderGiftBuilderOptions() {
    if (!siteData || !siteData.giftBuilder) return;
    var bouquets = siteData.giftBuilder.bouquets || [];
    var treatments = siteData.giftBuilder.treatments || [];
    if (!bouquets.length || !treatments.length) return;
    var bouquetSelect = document.getElementById('gift-bouquet');
    var treatmentSelect = document.getElementById('gift-treatment');
    if (!bouquetSelect || !treatmentSelect) return;

    var firstBouquetId = safeItemId(bouquets[0], 'bouquet', 0);
    var firstTreatmentId = safeItemId(treatments[0], 'treatment', 0);
    var prevBouquet = bouquetSelect.value || firstBouquetId;
    var prevTreatment = treatmentSelect.value || firstTreatmentId;

    bouquetSelect.innerHTML = bouquets.map(function (b, idx) {
      var id = safeItemId(b, 'bouquet', idx);
      return '<option value="' + escapeHtml(id) + '" data-price="' + (Number(b.price) || 0) + '">' + escapeHtml(t(b.label)) + '</option>';
    }).join('');

    treatmentSelect.innerHTML = treatments.map(function (tr, idx) {
      var id = safeItemId(tr, 'treatment', idx);
      return '<option value="' + escapeHtml(id) + '" data-price="' + (Number(tr.price) || 0) + '" data-service="' + escapeHtml(tr.serviceOption || 'nails') + '">' + escapeHtml(t(tr.label)) + '</option>';
    }).join('');

    bouquetSelect.value = prevBouquet;
    if (!bouquetSelect.value) bouquetSelect.value = firstBouquetId;
    treatmentSelect.value = prevTreatment;
    if (!treatmentSelect.value) treatmentSelect.value = firstTreatmentId;
    updateGiftTotal();
  }

  function getActiveDiscount() {
    var active = getActiveCampaign();
    var pct = active && Number(active.discountPercent) > 0 ? Number(active.discountPercent) : 0;
    if (!pct) return { pct: 0, badge: '' };
    var badge = active.discountBadge ? t(active.discountBadge) : ('-' + pct + '%');
    var name = badge.replace(/^\s*-?\s*\d+\s*%\s*[·:|-]?\s*/, '');
    return { pct: pct, badge: badge, name: name };
  }

  function computeDiscountedEuro(amount, pct) {
    if (!pct || pct <= 0 || !amount) return amount;
    return Math.round((amount * (100 - pct)) / 100);
  }

  function updateGiftTotal() {
    var bouquetSelect = document.getElementById('gift-bouquet');
    var treatmentSelect = document.getElementById('gift-treatment');
    var totalEl = document.getElementById('gift-total-amount');
    var origEl = document.getElementById('gift-original-amount');
    var discountPill = document.getElementById('gift-discount-pill');
    var totalLabel = document.getElementById('gift-total-label');
    if (!bouquetSelect || !treatmentSelect || !totalEl) return;

    var bOpt = bouquetSelect.options[bouquetSelect.selectedIndex];
    var tOpt = treatmentSelect.options[treatmentSelect.selectedIndex];
    var sum = (bOpt ? parseInt(bOpt.getAttribute('data-price') || '0', 10) : 0) +
              (tOpt ? parseInt(tOpt.getAttribute('data-price') || '0', 10) : 0);

    var disc = getActiveDiscount();
    var finalTotal = disc.pct > 0 ? computeDiscountedEuro(sum, disc.pct) : sum;

    if (totalLabel) totalLabel.textContent = UI_COPY[currentLang].guideTotal;
    if (origEl) {
      origEl.hidden = !(disc.pct > 0);
      origEl.textContent = sum + '€';
    }
    if (discountPill) {
      discountPill.hidden = !(disc.pct > 0);
      discountPill.textContent = disc.badge;
    }

    var motion = getMotion();
    if (lastGiftTotal !== null && lastGiftTotal !== finalTotal && motion && typeof motion.animateGiftTotal === 'function') {
      motion.animateGiftTotal(totalEl, lastGiftTotal, finalTotal, document.getElementById('gift-pocket'));
    } else {
      totalEl.textContent = finalTotal + '€';
    }
    lastGiftTotal = finalTotal;
  }

  function renderFolioTabs() {
    if (!siteData || !siteData.folioTabs || !siteData.folioTabs.length) return;
    var tabs = siteData.folioTabs;
    var activeExists = tabs.some(function (tab, idx) { return safeItemId(tab, 'tab', idx) === activeFolioTab; });
    if (!activeExists) activeFolioTab = safeItemId(tabs[0], 'tab', 0);

    var tabsContainer = document.getElementById('folio-tabs');
    if (tabsContainer) {
      tabsContainer.innerHTML = tabs.map(function (tab, idx) {
        var tabId = safeItemId(tab, 'tab', idx);
        var active = tabId === activeFolioTab;
        return '<button type="button" class="folio-tab-btn" data-folio-tab="' + escapeHtml(tabId) + '" data-tab-index="' + idx + '" aria-pressed="' + active + '">' + escapeHtml(t(tab.label)) + '</button>';
      }).join('');

      tabsContainer.querySelectorAll('[data-folio-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeFolioTab = btn.getAttribute('data-folio-tab');
          renderFolioTabs();
          updateFolioPreviewPhoto(true);
          notifyRendered();
        });
      });
    }

    var ledger = document.getElementById('folio-flower-ledger');
    if (ledger) {
      ledger.innerHTML = tabs.map(function (tab, idx) {
        var tabId = safeItemId(tab, 'tab', idx);
        var detailClass = tab.isPrice ? 'folio-ledger-price tabular-nums' : 'folio-ledger-sub';
        return (
          '<li class="folio-ledger-item" data-tab-index="' + idx + '">' +
            '<button type="button" class="folio-ledger-trigger" data-jump-flower-tab="' + escapeHtml(tabId) + '">' +
              '<span class="folio-ledger-name">' + escapeHtml(t(tab.ledgerTitle)) + '</span>' +
              '<span class="' + detailClass + '">' + escapeHtml(t(tab.ledgerDetail)) + '</span>' +
            '</button>' +
          '</li>'
        );
      }).join('');

      ledger.querySelectorAll('[data-jump-flower-tab]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (document.body.classList.contains('aava-edit-active')) return;
          activeFolioTab = btn.getAttribute('data-jump-flower-tab');
          renderFolioTabs();
          notifyRendered();
        });
      });
    }

    updateFolioPreviewPhoto();
  }

  function updateFolioPreviewPhoto(animateSwap) {
    if (!siteData || !siteData.folioTabs || !siteData.folioTabs.length) return;
    var img = document.getElementById('folio-flower-photo');
    if (!img) return;
    var tab = siteData.folioTabs.find(function (item, idx) { return safeItemId(item, 'tab', idx) === activeFolioTab; }) || siteData.folioTabs[0];
    if (!tab) return;
    var nextSrc = resolveImagePath(tab.image);
    var changed = img.getAttribute('src') !== nextSrc;
    img.src = nextSrc;
    img.alt = t(tab.imageAlt);
    var motion = getMotion();
    if (animateSwap && changed && motion && typeof motion.animatePhotoSwap === 'function') {
      motion.animatePhotoSwap(img);
    }
  }

  function renderOpeningSpaLedger() {
    if (!siteData || !siteData.spa || !siteData.spa.treatments) return;

    // 1. Legacy v2 ledger if present
    var list = document.getElementById('folio-spa-ledger');
    if (list) {
      list.innerHTML = siteData.spa.treatments.map(function (item, idx) {
        var id = safeItemId(item, 'spa', idx);
        return (
          '<li class="folio-ledger-item" data-spa-index="' + idx + '">' +
            '<button type="button" class="folio-ledger-trigger" data-pair-treatment="' + escapeHtml(id) + '">' +
              '<span class="folio-ledger-name">' + escapeHtml(t(item.shortTitle || item.title)) + '</span>' +
              '<span class="folio-ledger-price tabular-nums">' + escapeHtml(item.price) + '</span>' +
            '</button>' +
          '</li>'
        );
      }).join('');

      list.querySelectorAll('[data-pair-treatment]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (document.body.classList.contains('aava-edit-active')) return;
          pairTreatmentInPocket(btn.getAttribute('data-pair-treatment'), false);
        });
      });
    }

    // 2. Hero price strip: flowers only (nail & spa prices live in the service menu)
    var heroStrip = document.getElementById('hero-price-list');
    if (heroStrip) {
      var stripFlowers = Array.isArray(siteData.flowers) ? siteData.flowers : [];
      heroStrip.innerHTML = stripFlowers.map(function (item, idx) {
        return (
          '<li class="hero-price-item" data-flower-index="' + idx + '">' +
            '<a href="#flowers">' +
              '<span class="hero-strip-name">' + escapeHtml(t(item.title)) + '</span>' +
              '<span class="hero-price-val tabular-nums">' + escapeHtml(t(item.price)) + '</span>' +
            '</a>' +
          '</li>'
        );
      }).join('');
    }
  }

  function renderSpaLookbookTeaser() {
    var teaser = document.getElementById('spa-lookbook-teaser');
    if (!teaser || !siteData || !siteData.spa || !Array.isArray(siteData.spa.gallery)) return;
    var preview = siteData.spa.gallery.slice(0, 3);
    teaser.innerHTML = preview.map(function (item) {
      return (
        '<a href="' + escapeHtml(NAILS_PAGE_URL) + '" class="lookbook-teaser-thumb" aria-label="' + escapeHtml(t(item.title)) + '">' +
          '<img src="' + escapeHtml(resolveImagePath(item.image)) + '" alt="' + escapeHtml(t(item.imageAlt || item.title)) + '" width="768" height="1024">' +
        '</a>'
      );
    }).join('');
  }

  function renderNailLookbookGallery() {
    var grid = document.getElementById('nail-gallery-grid');
    if (!grid || !siteData || !siteData.spa || !Array.isArray(siteData.spa.gallery)) return;

    var timmaHref = getTimmaUrl();
    grid.innerHTML = siteData.spa.gallery.map(function (item, idx) {
      var id = safeItemId(item, 'nail', idx);
      var cat = item.category || 'manicure';
      return (
        '<article class="nail-plate" data-nail-category="' + escapeHtml(cat) + '" data-nail-index="' + idx + '">' +
          '<div class="nail-plate-media">' +
            '<img src="' + escapeHtml(resolveImagePath(item.image)) + '" alt="' + escapeHtml(t(item.imageAlt || item.title)) + '" width="768" height="1024">' +
          '</div>' +
          '<div class="nail-plate-body">' +
            '<div>' +
              '<h3 class="nail-plate-title">' + escapeHtml(t(item.title)) + '</h3>' +
              '<p class="nail-plate-caption">' + escapeHtml(t(item.caption)) + '</p>' +
            '</div>' +
            '<div class="nail-plate-foot">' +
              '<span class="nail-plate-price tabular-nums">' + escapeHtml(item.price || '') + '</span>' +
              '<a href="' + escapeHtml(timmaHref) + '" target="_blank" rel="noopener noreferrer" class="catalog-action" data-book-look="' + escapeHtml(id) + '">' + escapeHtml(UI_COPY[currentLang].bookLook) + '</a>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-book-look]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (document.body.classList.contains('aava-edit-active')) {
          e.preventDefault();
        }
      });
    });

    applyNailFilter(activeNailCategory, false);
  }

  function applyNailFilter(category, animate) {
    activeNailCategory = category || 'all';
    var grid = document.getElementById('nail-gallery-grid');
    var empty = document.getElementById('nail-gallery-empty');
    if (!grid) return;

    document.querySelectorAll('.nail-filter-pill').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-nail-target') === activeNailCategory));
    });

    var mutate = function () {
      var visible = 0;
      grid.querySelectorAll('.nail-plate').forEach(function (card) {
        var match = activeNailCategory === 'all' || card.getAttribute('data-nail-category') === activeNailCategory;
        card.classList.toggle('is-hidden', !match);
        if (match) visible += 1;
      });
      if (empty) empty.classList.toggle('is-visible', visible === 0);
    };

    var motion = getMotion();
    if (animate !== false && motion && typeof motion.flipFilter === 'function') {
      motion.flipFilter(grid, '.nail-plate', mutate);
    } else {
      mutate();
    }
  }

  function renderFlowerCatalog() {
    if (!siteData || !siteData.flowers) return;
    var grid = document.getElementById('flower-grid');
    if (!grid) return;

    grid.innerHTML = siteData.flowers.map(function (item, idx) {
      var itemId = safeItemId(item, 'flower', idx);
      var spanClass = idx < 2 ? 'catalog-plate-wide' : 'catalog-plate-std';
      var cats = (item.categories || []).join(' ');
      var waHref = buildWhatsAppUrl(fillTemplate(UI_COPY[currentLang].whatsappFlowerItem, { title: t(item.title) }));
      return (
        '<article class="flower-card catalog-plate ' + spanClass + '" data-category="' + escapeHtml(cats) + '" data-flower-index="' + idx + '">' +
          '<div class="catalog-media">' +
            '<img src="' + escapeHtml(resolveImagePath(item.image)) + '" alt="' + escapeHtml(t(item.imageAlt)) + '" width="1200" height="896">' +
          '</div>' +
          '<div class="catalog-body">' +
            '<div>' +
              '<div class="catalog-top-line">' +
                '<h3 class="catalog-title">' + escapeHtml(t(item.title)) + '</h3>' +
                '<span class="catalog-price tabular-nums">' + escapeHtml(t(item.price)) + '</span>' +
              '</div>' +
              '<p class="catalog-desc">' + escapeHtml(t(item.description)) + '</p>' +
            '</div>' +
            '<div class="catalog-foot">' +
              '<span class="catalog-note">' +
                '<svg class="icon icon-sm" aria-hidden="true"><use href="#ph-check"/></svg>' +
                '<span>' + escapeHtml(t(item.note)) + '</span>' +
              '</span>' +
              '<a href="' + escapeHtml(waHref) + '" target="_blank" rel="noopener noreferrer" class="catalog-action catalog-action-wa" data-wa-flower="' + escapeHtml(itemId) + '">' +
                '<svg class="icon icon-sm" aria-hidden="true"><use href="#ph-whatsapp-logo"/></svg>' +
                '<span>' + escapeHtml(UI_COPY[currentLang].orderWhatsApp) + '</span>' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-wa-flower]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (document.body.classList.contains('aava-edit-active')) {
          e.preventDefault();
        }
      });
    });

    applyFlowerFilter(activeFlowerCategory, false);
  }

  function renderFoodSection() {
    var list = document.getElementById('food-menu-list');
    var gallery = document.getElementById('food-photo-gallery');
    var waCta = document.getElementById('food-whatsapp-cta');
    if (waCta) {
      waCta.setAttribute('href', buildWhatsAppUrl(UI_COPY[currentLang].whatsappFoodDefault));
      if (!waCta.dataset.editBound) {
        waCta.dataset.editBound = '1';
        waCta.addEventListener('click', function (e) {
          if (document.body.classList.contains('aava-edit-active')) {
            e.preventDefault();
          }
        });
      }
    }

    var food = siteData && siteData.food;
    if (!food) return;

    if (list && Array.isArray(food.items)) {
      list.innerHTML = food.items.map(function (item, idx) {
        var itemId = safeItemId(item, 'food', idx);
        var title = t(item.title);
        var desc = t(item.description);
        var options = t(item.options);
        var price = item.price ? t(item.price) : '';
        var waHref = buildWhatsAppUrl(fillTemplate(UI_COPY[currentLang].whatsappFoodItem, { title: title }));
        return (
          '<li class="food-menu-row" data-food-index="' + idx + '">' +
            '<div>' +
              '<h4 class="food-item-title">' + escapeHtml(title) + '</h4>' +
              (desc ? '<p class="food-item-desc">' + escapeHtml(desc) + '</p>' : '') +
              (options ? '<p class="food-item-options">' + escapeHtml(options) + '</p>' : '') +
            '</div>' +
            '<div class="food-item-actions">' +
              (price ? '<span class="food-item-price tabular-nums">' + escapeHtml(price) + '</span>' : '') +
              '<a href="' + escapeHtml(waHref) + '" target="_blank" rel="noopener noreferrer" class="food-order-link" data-wa-food="' + escapeHtml(itemId) + '">' +
                '<svg class="icon icon-sm" aria-hidden="true"><use href="#ph-whatsapp-logo"/></svg>' +
                '<span>' + escapeHtml(UI_COPY[currentLang].orderWhatsApp) + '</span>' +
              '</a>' +
            '</div>' +
          '</li>'
        );
      }).join('');

      list.querySelectorAll('[data-wa-food]').forEach(function (link) {
        link.addEventListener('click', function (e) {
          if (document.body.classList.contains('aava-edit-active')) {
            e.preventDefault();
          }
        });
      });
    }

    if (gallery && Array.isArray(food.photos)) {
      gallery.innerHTML = food.photos.map(function (photo, idx) {
        return (
          '<figure class="food-photo-card" data-food-photo-index="' + idx + '">' +
            '<img src="' + escapeHtml(resolveImagePath(photo.image)) + '" alt="' + escapeHtml(t(photo.imageAlt)) + '" width="1152" height="864" loading="lazy" decoding="async">' +
          '</figure>'
        );
      }).join('');
    }
  }

  function renderSpaMenuTabs() {
    var tabsEl = document.getElementById('spa-menu-tabs');
    if (!tabsEl || !siteData || !siteData.spa) return;
    var categories = Array.isArray(siteData.spa.menuCategories) ? siteData.spa.menuCategories : [];
    var isNailsPage = document.body && document.body.getAttribute('data-page') === 'nails';

    var featuredCount = Array.isArray(siteData.spa.treatments) ? siteData.spa.treatments.length : 0;
    var tabDefs = [];

    if (!isNailsPage) {
      tabDefs.push({
        id: 'overview',
        text: UI_COPY[currentLang].featuredTab + ' (' + featuredCount + ')'
      });
    }

    // On nails.html put Hands/Nails first so visitors see the complete nail menu immediately
    var orderedCats = categories.slice();
    if (isNailsPage) {
      orderedCats.sort(function (a, b) {
        if (a.id === 'kadet-kynnet') return -1;
        if (b.id === 'kadet-kynnet') return 1;
        return 0;
      });
    }

    orderedCats.forEach(function (cat) {
      var count = Array.isArray(cat.items) ? cat.items.length : 0;
      tabDefs.push({
        id: cat.id,
        text: t(cat.label) + ' (' + count + ')'
      });
    });

    if (isNailsPage) {
      tabDefs.push({
        id: 'overview',
        text: UI_COPY[currentLang].featuredTab + ' (' + featuredCount + ')'
      });
    }

    var validIds = tabDefs.map(function (d) { return d.id; });
    if (validIds.indexOf(activeSpaMenuTab) === -1) {
      activeSpaMenuTab = tabDefs[0] ? tabDefs[0].id : 'overview';
    }

    tabsEl.innerHTML = tabDefs.map(function (def) {
      var active = def.id === activeSpaMenuTab;
      return (
        '<button type="button" class="spa-menu-tab" data-spa-cat="' + escapeHtml(def.id) + '" aria-pressed="' + String(active) + '">' +
          escapeHtml(def.text) +
        '</button>'
      );
    }).join('');

    tabsEl.querySelectorAll('.spa-menu-tab[data-spa-cat]').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        var nextCat = tabBtn.getAttribute('data-spa-cat') || 'overview';
        if (nextCat === activeSpaMenuTab) return;
        activeSpaMenuTab = nextCat;
        renderDetailedSpaLedger(true);
        notifyRendered();
      });
    });
  }

  function renderDetailedSpaLedger(animateRows) {
    if (!siteData || !siteData.spa || !siteData.spa.treatments) return;
    var list = document.getElementById('spa-detail-list');
    if (!list) return;

    var payNote = document.getElementById('spa-payments-note');
    if (payNote && siteData.meta && siteData.meta.paymentsNote) {
      payNote.textContent = t(siteData.meta.paymentsNote);
    }

    renderSpaMenuTabs();

    var categories = Array.isArray(siteData.spa.menuCategories) ? siteData.spa.menuCategories : [];
    var activeCategoryObj = activeSpaMenuTab !== 'overview'
      ? categories.find(function (c) { return c.id === activeSpaMenuTab; })
      : null;

    var rowsToRender = activeCategoryObj && Array.isArray(activeCategoryObj.items)
      ? activeCategoryObj.items
      : siteData.spa.treatments;

    var isOverview = !activeCategoryObj;

    var metaBar = document.getElementById('spa-active-cat-meta');
    if (metaBar) {
      if (activeCategoryObj) {
        var catTitle = t(activeCategoryObj.label);
        var timmaOrig = activeCategoryObj.timmaName || '';
        var showTimmaTag = currentLang === 'en' && timmaOrig && timmaOrig.toLowerCase() !== catTitle.toLowerCase();
        metaBar.hidden = false;
        metaBar.innerHTML =
          '<span class="spa-cat-meta-title">' + escapeHtml(catTitle) +
            (showTimmaTag ? ' <span class="spa-cat-meta-timma">· ' + escapeHtml(timmaOrig) + '</span>' : '') +
          '</span>' +
          '<span class="spa-cat-meta-count tabular-nums">' + escapeHtml(fillTemplate(UI_COPY[currentLang][rowsToRender.length === 1 ? 'servicesCountOne' : 'servicesCount'], { n: rowsToRender.length })) + '</span>';
      } else {
        metaBar.hidden = true;
        metaBar.innerHTML = '';
      }
    }

    var timmaHref = getTimmaUrl();
    list.innerHTML = rowsToRender.map(function (item, idx) {
      var id = safeItemId(item, isOverview ? 'spa' : activeCategoryObj.id, idx);
      var rowAttr = isOverview
        ? 'data-spa-index="' + idx + '"'
        : 'data-menu-cat="' + escapeHtml(activeCategoryObj.id) + '" data-menu-index="' + idx + '"';
      var durHtml = item.duration
        ? ' <span class="spa-detail-duration tabular-nums">' + escapeHtml(item.duration) + '</span>'
        : '';
      return (
        '<li class="spa-detail-row" ' + rowAttr + '>' +
          '<div>' +
            '<div class="spa-detail-head"><h4>' + escapeHtml(t(item.title)) + '</h4>' + durHtml + '</div>' +
            '<p>' + escapeHtml(t(item.description)) + '</p>' +
          '</div>' +
          '<div class="spa-detail-actions">' +
            '<span class="spa-detail-price tabular-nums">' + escapeHtml(item.price) + '</span>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-pair-gift="' + escapeHtml(id) + '">' + escapeHtml(UI_COPY[currentLang].pairGiftCard) + '</button>' +
            '<a href="' + escapeHtml(timmaHref) + '" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" data-book-timma="1">' + escapeHtml(UI_COPY[currentLang].bookNow) + '</a>' +
          '</div>' +
        '</li>'
      );
    }).join('');

    var addonsBox = document.getElementById('spa-addons-box');
    if (addonsBox) {
      var addons = activeCategoryObj && Array.isArray(activeCategoryObj.additionalServices)
        ? activeCategoryObj.additionalServices
        : [];
      if (addons.length) {
        addonsBox.hidden = false;
        addonsBox.innerHTML =
          '<div class="spa-addons-head">' +
            '<h4>' + escapeHtml(UI_COPY[currentLang].addonsTitle) + '</h4>' +
            '<span>' + escapeHtml(UI_COPY[currentLang].addonsNote) + '</span>' +
          '</div>' +
          '<ul class="spa-addons-grid">' +
            addons.map(function (a) {
              return (
                '<li class="spa-addon-item">' +
                  '<span>' + escapeHtml(t(a.title)) + '</span>' +
                  '<strong class="tabular-nums">' + escapeHtml(a.price) + '</strong>' +
                '</li>'
              );
            }).join('') +
          '</ul>';
      } else {
        addonsBox.hidden = true;
        addonsBox.innerHTML = '';
      }
    }

    list.querySelectorAll('[data-pair-gift]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (document.body.classList.contains('aava-edit-active')) return;
        var trId = btn.getAttribute('data-pair-gift');
        var item = rowsToRender.find(function (x, idx) {
          return safeItemId(x, isOverview ? 'spa' : activeCategoryObj.id, idx) === trId;
        });
        if (!document.getElementById('gift-treatment')) {
          window.location.href = HOME_PAGE_URL + '?pair=' + encodeURIComponent(trId) + '#gift-pocket';
          return;
        }
        pairTreatmentInPocket(trId, true, item);
      });
    });

    list.querySelectorAll('[data-book-timma]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (document.body.classList.contains('aava-edit-active')) {
          e.preventDefault();
          return;
        }
        if (getTimmaEmbedUrl() && document.getElementById('timma-booking-pane')) {
          e.preventDefault();
          setPanelMode('booking', true);
          var visitEl = document.getElementById('visit');
          if (visitEl) {
            var motion = getMotion();
            if (motion && typeof motion.scrollTo === 'function') {
              motion.scrollTo(visitEl);
            } else {
              var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              visitEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
            }
          }
        }
      });
    });

    var motion = getMotion();
    if (animateRows && motion && typeof motion.animateSpaLedger === 'function') {
      motion.animateSpaLedger(list, addonsBox);
    } else if (motion && typeof motion.refresh === 'function') {
      motion.refresh();
    }
  }

  function renderMetaAndHours() {
    if (!siteData || !siteData.meta) return;
    var hoursList = document.getElementById('hours-list');
    if (hoursList && siteData.meta.hours) {
      hoursList.innerHTML = siteData.meta.hours.map(function (row, idx) {
        return (
          '<li class="hours-row" data-hours-index="' + idx + '">' +
            '<span class="hours-day">' + escapeHtml(t(row.day)) + '</span>' +
            '<span class="hours-time tabular-nums">' + escapeHtml(formatHoursRange(row)) + '</span>' +
          '</li>'
        );
      }).join('');
    }

    var addrLine = document.getElementById('shop-address-line');
    var addrHint = document.getElementById('shop-address-hint');
    var phoneLink = document.getElementById('shop-phone-link');
    var phoneText = document.getElementById('shop-phone-text');
    var ratingEl = document.getElementById('shop-rating-val');

    if (addrLine) addrLine.textContent = t(siteData.meta.addressLine);
    if (addrHint) addrHint.textContent = t(siteData.meta.addressHint);
    if (phoneLink) phoneLink.setAttribute('href', derivePhoneHref(siteData.meta.phoneDisplay, siteData.meta.phoneHref));
    if (phoneText) phoneText.textContent = siteData.meta.phoneDisplay;
    if (ratingEl) ratingEl.textContent = siteData.meta.googleRating;

    var mobPhoneLink = document.getElementById('mobile-phone-link');
    var mobPhoneText = document.getElementById('mobile-phone-text');
    if (mobPhoneLink) mobPhoneLink.setAttribute('href', derivePhoneHref(siteData.meta.phoneDisplay, siteData.meta.phoneHref));
    if (mobPhoneText) mobPhoneText.textContent = siteData.meta.phoneDisplay;

    var phoneHref = derivePhoneHref(siteData.meta.phoneDisplay, siteData.meta.phoneHref);
    var timmaHref = getTimmaUrl();
    var lookbookTimma = document.getElementById('lookbook-timma-link');
    var mobileTimma = document.getElementById('mobile-timma-cta');
    var bookingTimma = document.getElementById('booking-timma-link');
    var bookingWa = document.getElementById('booking-whatsapp-link');
    var bookingCall = document.getElementById('booking-call-link');
    var timmaPayLine = document.getElementById('timma-payments-line');
    var shopWa = document.getElementById('shop-whatsapp-link');
    var customBouquetWa = document.getElementById('custom-bouquet-whatsapp');

    if (lookbookTimma) lookbookTimma.setAttribute('href', timmaHref);
    if (mobileTimma) mobileTimma.setAttribute('href', timmaHref);
    if (bookingTimma) bookingTimma.setAttribute('href', timmaHref);
    if (bookingWa) bookingWa.setAttribute('href', buildWhatsAppUrl(UI_COPY[currentLang].whatsappSpaQuestion));
    if (bookingCall) bookingCall.setAttribute('href', phoneHref);
    if (timmaPayLine && siteData.meta.paymentsNote) timmaPayLine.textContent = t(siteData.meta.paymentsNote);
    if (shopWa) shopWa.setAttribute('href', buildWhatsAppUrl(UI_COPY[currentLang].whatsappDefaultFlower));
    if (customBouquetWa) customBouquetWa.setAttribute('href', buildWhatsAppUrl(UI_COPY[currentLang].whatsappCustomBouquet));

    var mapQuery = (siteData.meta && siteData.meta.mapQuery) || t(siteData.meta.addressLine) || 'Puistolantori 1, 00760 Helsinki, Finland';
    var mapLink = document.getElementById('shop-map-link');
    var mapFrame = document.getElementById('shop-map-iframe');
    if (mapLink) {
      mapLink.setAttribute('href', 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mapQuery));
    }
    if (mapFrame) {
      var expectedSrc = 'https://maps.google.com/maps?q=' + encodeURIComponent(mapQuery) + '&t=&z=15&ie=UTF8&iwloc=&output=embed';
      if (mapFrame.getAttribute('data-map-query') !== mapQuery) {
        mapFrame.setAttribute('data-map-query', mapQuery);
        mapFrame.setAttribute('src', expectedSrc);
      }
    }

    var disc = getActiveDiscount();
    var spaDiscBanner = document.getElementById('spa-discount-banner');
    if (spaDiscBanner) {
      if (disc.pct > 0) {
        spaDiscBanner.hidden = false;
        spaDiscBanner.innerHTML =
          '<span class="spa-discount-pct tabular-nums">-' + disc.pct + (currentLang === 'fi' ? ' %' : '%') + '</span>' +
          '<span class="spa-discount-text">' +
            (disc.name ? '<strong>' + escapeHtml(disc.name) + '</strong>' : '') +
            '<span>' + escapeHtml(UI_COPY[currentLang].discountHowTo) + '</span>' +
          '</span>';
      } else {
        spaDiscBanner.hidden = true;
        spaDiscBanner.textContent = '';
      }
    }
    updateFlowerWhatsAppCta();

    if (siteData.spa) {
      var spaHeroImg = document.getElementById('spa-hero-photo');
      if (spaHeroImg && siteData.spa.heroImage) {
        spaHeroImg.src = resolveImagePath(siteData.spa.heroImage);
        if (siteData.spa.heroImageAlt) spaHeroImg.alt = t(siteData.spa.heroImageAlt);
      }
      var spaRoomImg = document.getElementById('spa-room-photo');
      if (spaRoomImg && siteData.spa.roomImage) {
        spaRoomImg.src = resolveImagePath(siteData.spa.roomImage);
        if (siteData.spa.roomImageAlt) spaRoomImg.alt = t(siteData.spa.roomImageAlt);
      }
      var studioImg = document.getElementById('lookbook-studio-photo');
      if (studioImg && siteData.spa.studioImage) {
        studioImg.src = resolveImagePath(siteData.spa.studioImage);
        if (siteData.spa.studioImageAlt) studioImg.alt = t(siteData.spa.studioImageAlt);
      }
    }

    if (siteData.story && siteData.story.image) {
      var storyImg = document.getElementById('story-photo');
      if (storyImg) {
        storyImg.src = resolveImagePath(siteData.story.image);
        storyImg.alt = t(siteData.story.imageAlt);
      }
    }
  }

  /* ------------------------------------------------------------------------
   * 3. Seasonal Campaign Hero Banner & Pop-up (Designer-Managed Presets)
   * ------------------------------------------------------------------------ */
  function getActiveCampaign() {
    if (!siteData || !siteData.campaignPopup) return null;
    var root = siteData.campaignPopup;
    if (root.presets && typeof root.presets === 'object') {
      var key = String(root.activeCampaign || 'none').trim();
      if (!key || key === 'none') return null;
      var preset = root.presets[key];
      if (!preset || !preset.enabled) return null;
      return preset;
    }
    // Backwards-compatible fallback for flat campaign object
    if (!root.enabled) return null;
    return {
      enabled: true,
      showDelayMs: root.showDelayMs,
      heroBanner: root.heroBanner || null,
      popup: root
    };
  }

  function renderCampaignHeroBanner() {
    var banner = document.getElementById('campaign-hero-banner');
    if (!banner) return;
    var active = getActiveCampaign();
    var dismissed = false;
    try {
      dismissed = sessionStorage.getItem(SESSION_BANNER_DISMISSED) === '1';
    } catch (_) {}

    if (!active || !active.heroBanner || !active.heroBanner.enabled || dismissed) {
      banner.classList.remove('is-visible');
      return;
    }

    var labelEl = document.getElementById('campaign-hero-label');
    var textEl = document.getElementById('campaign-hero-text');
    var ctaEl = document.getElementById('campaign-hero-cta-label');
    var dismissBtn = document.getElementById('campaign-hero-dismiss');

    if (labelEl) labelEl.textContent = t(active.heroBanner.label);
    if (textEl) textEl.textContent = t(active.heroBanner.text);
    if (ctaEl) ctaEl.textContent = t(active.heroBanner.ctaLabel);
    if (dismissBtn) dismissBtn.setAttribute('aria-label', UI_COPY[currentLang].bannerDismiss);
    banner.classList.add('is-visible');
  }

  function renderCampaignPopup() {
    var backdrop = document.getElementById('campaign-backdrop');
    var reopenBtn = document.getElementById('campaign-reopen-btn');
    if (!backdrop) return;

    var active = getActiveCampaign();
    if (!active || !active.popup) {
      backdrop.classList.remove('is-open');
      if (reopenBtn) reopenBtn.classList.add('is-disabled');
      return;
    }

    if (reopenBtn) reopenBtn.classList.remove('is-disabled');
    var cfg = active.popup;

    var img = document.getElementById('campaign-img');
    var title = document.getElementById('campaign-title');
    var body = document.getElementById('campaign-body');
    var note = document.getElementById('campaign-note');
    var cta = document.getElementById('campaign-cta-label');
    var closeBtn = document.getElementById('campaign-close-btn');

    if (closeBtn) closeBtn.setAttribute('aria-label', UI_COPY[currentLang].popupClose);
    if (img) {
      img.src = resolveImagePath(cfg.image);
      img.alt = t(cfg.imageAlt);
    }
    if (title) title.textContent = t(cfg.title);
    if (body) body.textContent = t(cfg.body);
    if (note) note.textContent = t(cfg.note);
    if (cta) cta.textContent = t(cfg.ctaLabel);
  }

  var lastFocusedBeforePopup = null;

  function openCampaignPopup() {
    var active = getActiveCampaign();
    if (!active || !active.popup) return;
    var backdrop = document.getElementById('campaign-backdrop');
    var dialog = document.getElementById('campaign-dialog');
    if (!backdrop) return;
    lastFocusedBeforePopup = document.activeElement;
    renderCampaignPopup();
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    var motion = getMotion();
    if (motion && typeof motion.animateCampaignOpen === 'function') {
      motion.animateCampaignOpen(backdrop, dialog);
    }
    if (dialog) dialog.focus();
  }

  function closeCampaignPopup(remember) {
    var backdrop = document.getElementById('campaign-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
    if (remember) {
      try {
        sessionStorage.setItem(SESSION_POPUP_DISMISSED, '1');
      } catch (_) {}
    }
    if (lastFocusedBeforePopup && typeof lastFocusedBeforePopup.focus === 'function') {
      lastFocusedBeforePopup.focus();
      lastFocusedBeforePopup = null;
    }
  }

  function initCampaignPopup() {
    var backdrop = document.getElementById('campaign-backdrop');
    var dialog = document.getElementById('campaign-dialog');
    var closeBtn = document.getElementById('campaign-close-btn');
    var dismissBtn = document.getElementById('campaign-dismiss-btn');
    var ctaBtn = document.getElementById('campaign-cta-btn');
    var reopenBtn = document.getElementById('campaign-reopen-btn');

    if (closeBtn) closeBtn.addEventListener('click', function () { closeCampaignPopup(true); });
    if (dismissBtn) dismissBtn.addEventListener('click', function () { closeCampaignPopup(true); });
    if (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) closeCampaignPopup(true);
      });
    }
    var heroCta = document.getElementById('campaign-hero-cta');
    var heroDismiss = document.getElementById('campaign-hero-dismiss');

    if (heroCta) {
      heroCta.addEventListener('click', function () {
        openCampaignPopup();
      });
    }
    if (heroDismiss) {
      heroDismiss.addEventListener('click', function () {
        var banner = document.getElementById('campaign-hero-banner');
        if (banner) banner.classList.remove('is-visible');
        try { sessionStorage.setItem(SESSION_BANNER_DISMISSED, '1'); } catch (_) {}
      });
    }

    if (ctaBtn) {
      ctaBtn.addEventListener('click', function () {
        closeCampaignPopup(true);
        var active = getActiveCampaign();
        if (active && active.popup) {
          prefillAndScrollToForm(
            active.popup.prefillService || 'giftcard',
            t(active.popup.prefillNote)
          );
        }
      });
    }
    if (reopenBtn) {
      reopenBtn.addEventListener('click', function () {
        openCampaignPopup();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!backdrop || !backdrop.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeCampaignPopup(true);
        return;
      }
      if (e.key === 'Tab' && dialog) {
        var focusables = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Auto-show once per session when enabled (skip in edit mode or when ?nopopup=1 is passed)
    var params = new URLSearchParams(window.location.search);
    var isEditUrl = params.get('edit') === '1';
    var skipAuto = params.get('nopopup') === '1' || isEditUrl;
    var forceShow = params.get('popup') === '1' && !isEditUrl;
    var dismissed = false;
    try {
      dismissed = sessionStorage.getItem(SESSION_POPUP_DISMISSED) === '1';
    } catch (_) {}

    var activeCampaign = getActiveCampaign();
    if (forceShow && activeCampaign) {
      openCampaignPopup();
    } else if (!skipAuto && !dismissed && activeCampaign) {
      var delay = typeof activeCampaign.showDelayMs === 'number' ? activeCampaign.showDelayMs : 1400;
      window.setTimeout(openCampaignPopup, delay);
    }
  }

  /* ------------------------------------------------------------------------
   * 4. Interactive Gift Card Pocket + Form Pre-fill
   * ------------------------------------------------------------------------ */
  function pairTreatmentInPocket(treatmentId, scrollToTop, fallbackItem) {
    var treatmentSelect = document.getElementById('gift-treatment');
    var pocket = document.getElementById('gift-pocket');
    if (!treatmentSelect) return;

    var hasMatch = Array.prototype.some.call(treatmentSelect.options, function (opt) {
      return opt.value === treatmentId;
    });
    if (hasMatch) {
      treatmentSelect.value = treatmentId;
    } else if (fallbackItem) {
      var priceDigits = String(fallbackItem.price || '').match(/\d+/);
      var parsedPrice = priceDigits ? parseInt(priceDigits[0], 10) : 0;
      if (parsedPrice > 0) {
        var customOpt = treatmentSelect.querySelector('option[value="__custom__"]');
        if (!customOpt) {
          customOpt = document.createElement('option');
          customOpt.value = '__custom__';
          treatmentSelect.appendChild(customOpt);
        }
        customOpt.setAttribute('data-price', String(parsedPrice));
        customOpt.textContent = t(fallbackItem.title) + ' (' + fallbackItem.price + ')';
        treatmentSelect.value = '__custom__';
      }
    }
    updateGiftTotal();

    if (pocket) {
      pocket.classList.add('is-pulsed');
      window.setTimeout(function () {
        pocket.classList.remove('is-pulsed');
      }, 450);
    }

    if (scrollToTop) {
      var motion = getMotion();
      if (motion && typeof motion.scrollTo === 'function') {
        motion.scrollTo(0);
      } else {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  }

  function setPanelMode(mode, animatePane) {
    activePanelMode = mode === 'inquiry' ? 'inquiry' : 'booking';
    var bookingPane = document.getElementById('timma-booking-pane');
    var inquiryPane = document.getElementById('timma-inquiry-pane');
    document.querySelectorAll('#booking-mode-switch .panel-mode-tab').forEach(function (tab) {
      var isMatch = tab.getAttribute('data-panel-mode') === activePanelMode;
      tab.setAttribute('aria-pressed', String(isMatch));
      tab.setAttribute('aria-selected', String(isMatch));
    });
    if (bookingPane) bookingPane.hidden = activePanelMode !== 'booking';
    if (inquiryPane) inquiryPane.hidden = activePanelMode !== 'inquiry';
    var activePane = activePanelMode === 'booking' ? bookingPane : inquiryPane;
    var motion = getMotion();
    if (animatePane && activePane && motion && typeof motion.animatePaneSwap === 'function') {
      motion.animatePaneSwap(activePane);
    }
  }

  function updateFlowerWhatsAppCta() {
    var waCta = document.getElementById('flower-whatsapp-cta');
    var previewEl = document.getElementById('flower-whatsapp-preview');
    var msgText = activeWhatsAppMessage || UI_COPY[currentLang].whatsappDefaultFlower;
    if (waCta) {
      waCta.setAttribute('href', buildWhatsAppUrl(msgText));
    }
    if (previewEl) {
      if (activeWhatsAppMessage) {
        previewEl.hidden = false;
        previewEl.innerHTML =
          '<strong>' + escapeHtml(UI_COPY[currentLang].whatsappPreviewPrefix) + '</strong> ' +
          escapeHtml(activeWhatsAppMessage);
      } else {
        previewEl.hidden = true;
        previewEl.innerHTML = '';
      }
    }
  }

  function renderTimmaBookingPane() {
    var bookingPane = document.getElementById('timma-booking-pane');
    if (!bookingPane || !siteData) return;

    var embedSlot = document.getElementById('timma-embed-slot');
    var directCard = document.getElementById('timma-direct-card');
    var embedUrl = getTimmaEmbedUrl();

    if (embedSlot && directCard && embedUrl) {
      directCard.hidden = true;
      embedSlot.hidden = false;
      var existingFrame = embedSlot.querySelector('iframe.timma-embed-frame');
      if (!existingFrame || existingFrame.getAttribute('src') !== embedUrl) {
        embedSlot.innerHTML =
          '<iframe class="timma-embed-frame" src="' + escapeHtml(embedUrl) + '" title="' + escapeHtml(UI_COPY[currentLang].timmaIframeTitle) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
      } else {
        existingFrame.title = UI_COPY[currentLang].timmaIframeTitle;
      }
      return;
    }

    if (embedSlot) embedSlot.hidden = true;
    if (directCard) directCard.hidden = false;
  }

  function initTimmaBooking() {
    document.querySelectorAll('#booking-mode-switch .panel-mode-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        setPanelMode(tab.getAttribute('data-panel-mode'), true);
      });
    });
  }

  function prefillAndScrollToForm(serviceValue, noteText) {
    setPanelMode('inquiry', true);
    activeWhatsAppMessage = noteText || '';
    updateFlowerWhatsAppCta();

    var selectEl = document.getElementById('inquiry-service');
    var messageEl = document.getElementById('inquiry-message');
    var visitEl = document.getElementById('visit');
    if (selectEl && serviceValue) {
      var hasOpt = Array.prototype.some.call(selectEl.options, function (opt) {
        return opt.value === serviceValue;
      });
      selectEl.value = hasOpt ? serviceValue : 'giftcard';
      selectEl.classList.add('is-highlighted');
      window.setTimeout(function () {
        selectEl.classList.remove('is-highlighted');
      }, 1500);
    }
    if (messageEl && noteText) {
      messageEl.value = noteText;
    }
    if (visitEl) {
      var motion = getMotion();
      if (motion && typeof motion.scrollTo === 'function') {
        motion.scrollTo(visitEl);
      } else {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        visitEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      }
    }
  }

  function initGiftPocketActions() {
    var bouquetSelect = document.getElementById('gift-bouquet');
    var treatmentSelect = document.getElementById('gift-treatment');
    var buildBtn = document.getElementById('build-gift-card-btn');

    if (bouquetSelect) bouquetSelect.addEventListener('change', updateGiftTotal);
    if (treatmentSelect) treatmentSelect.addEventListener('change', updateGiftTotal);

    if (buildBtn) {
      buildBtn.addEventListener('click', function () {
        var bOpt = bouquetSelect.options[bouquetSelect.selectedIndex];
        var tOpt = treatmentSelect.options[treatmentSelect.selectedIndex];
        var sum = (bOpt ? parseInt(bOpt.getAttribute('data-price') || '0', 10) : 0) +
                  (tOpt ? parseInt(tOpt.getAttribute('data-price') || '0', 10) : 0);
        var disc = getActiveDiscount();
        var discounted = disc.pct > 0 ? computeDiscountedEuro(sum, disc.pct) : sum;
        var withOffer = disc.pct > 0 && discounted > 0;
        var msg = fillTemplate(UI_COPY[currentLang][withOffer ? 'giftCardMessageOffer' : 'giftCardMessage'], {
          bouquet: bOpt ? bOpt.textContent : '',
          treatment: tOpt ? tOpt.textContent : '',
          total: sum,
          pct: disc.pct,
          discounted: discounted
        });
        prefillAndScrollToForm('giftcard', msg);
      });
    }

    var mobileGiftBtn = document.getElementById('mobile-gift-cta');
    if (mobileGiftBtn) {
      mobileGiftBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var drawer = document.getElementById('mobile-drawer');
        var menuBtn = document.getElementById('mobile-menu-btn');
        if (drawer) drawer.classList.remove('is-open');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        prefillAndScrollToForm('giftcard', '');
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 5. Flower Category Filter
   * ------------------------------------------------------------------------ */
  function applyFlowerFilter(category, animate) {
    activeFlowerCategory = category || 'all';
    var grid = document.getElementById('flower-grid');
    var empty = document.getElementById('flower-empty');
    if (!grid) return;

    document.querySelectorAll('.filter-pill').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.target === activeFlowerCategory));
    });

    var mutate = function () {
      var visible = 0;
      var lastVisible = null;
      grid.querySelectorAll('.flower-card').forEach(function (card) {
        var cats = (card.dataset.category || '').split(' ');
        var match = activeFlowerCategory === 'all' || cats.indexOf(activeFlowerCategory) !== -1;
        card.classList.toggle('is-hidden', !match);
        card.classList.remove('is-odd-last');
        if (match) {
          visible += 1;
          lastVisible = card;
        }
      });
      // In two-column layouts a lone last card spans the row instead of leaving half of it empty.
      if (lastVisible && visible % 2 === 1 && visible > 1) lastVisible.classList.add('is-odd-last');
      grid.classList.toggle('is-filtered', activeFlowerCategory !== 'all');
      if (empty) empty.classList.toggle('is-visible', visible === 0);
    };

    var motion = getMotion();
    if (animate !== false && motion && typeof motion.flipFilter === 'function') {
      motion.flipFilter(grid, '.flower-card', mutate);
    } else {
      mutate();
    }
  }

  /* ------------------------------------------------------------------------
   * 6. Bilingual Language Toggle (EN / FI)
   * ------------------------------------------------------------------------ */
  function notifyRendered() {
    try {
      document.dispatchEvent(new CustomEvent('aava:rendered'));
    } catch (_) {}
  }

  function renderAllSections() {
    applyStaticTexts();
    renderFolioTabs();
    renderOpeningSpaLedger();
    renderGiftBuilderOptions();
    renderFlowerCatalog();
    renderSpaLookbookTeaser();
    renderNailLookbookGallery();
    renderDetailedSpaLedger();
    renderFoodSection();
    renderTimmaBookingPane();
    renderMetaAndHours();
    renderCampaignHeroBanner();
    renderCampaignPopup();
    updateLiveHours();
    updateThemeLabel();
    notifyRendered();
  }

  function fillTemplate(str, vars) {
    return String(str || '').replace(/\{(\w+)\}/g, function (match, name) {
      return vars && vars[name] !== undefined && vars[name] !== null ? String(vars[name]) : match;
    });
  }

  function syncUiCopy() {
    var ui = (siteData && siteData.texts && siteData.texts.ui) || {};
    ['en', 'fi', 'vi'].forEach(function (lang) {
      var copy = {};
      Object.keys(ui).forEach(function (key) {
        var entry = ui[key] || {};
        copy[key] = entry[lang] || entry.fi || entry.en || '';
      });
      UI_COPY[lang] = copy;
    });
  }

  // Fixed page texts: <el data-text="key"> and <input data-text-ph="key"> read data/texts.json.
  // A key starting with "ui:" points at an interface label instead of a page text.
  function applyStaticTexts() {
    syncUiCopy();
    var page = (siteData && siteData.texts && siteData.texts.page) || {};
    var lookup = function (key) {
      if (key.indexOf('ui:') === 0) return UI_COPY[currentLang][key.slice(3)] || '';
      var entry = page[key];
      return entry ? (entry[currentLang] || entry.fi || entry.en || '') : '';
    };

    document.querySelectorAll('[data-text]').forEach(function (el) {
      if (el === document.activeElement) return;
      var val = lookup(el.getAttribute('data-text'));
      if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-text-ph]').forEach(function (el) {
      var val = lookup(el.getAttribute('data-text-ph'));
      if (val) el.setAttribute('placeholder', val);
    });

    var isNailsPage = document.body && document.body.getAttribute('data-page') === 'nails';
    var title = UI_COPY[currentLang][isNailsPage ? 'nailsPageTitle' : 'pageTitle'];
    if (title) document.title = title;
    var desc = UI_COPY[currentLang][isNailsPage ? 'nailsPageDescription' : 'pageDescription'];
    var metaDesc = document.querySelector('meta[name="description"]');
    if (desc && metaDesc) metaDesc.setAttribute('content', desc);
  }

  function applyLanguage(lang, remember) {
    currentLang = (lang === 'en' || lang === 'vi') ? lang : 'fi';
    document.documentElement.lang = currentLang;

    if (remember) {
      try {
        localStorage.setItem(STORAGE_LANG, currentLang);
      } catch (_) {}
    }

    var btnEn = document.getElementById('btn-en');
    var btnFi = document.getElementById('btn-fi');
    var btnVi = document.getElementById('btn-vi');
    if (btnEn) btnEn.setAttribute('aria-pressed', String(currentLang === 'en'));
    if (btnFi) btnFi.setAttribute('aria-pressed', String(currentLang === 'fi'));
    if (btnVi) btnVi.setAttribute('aria-pressed', String(currentLang === 'vi'));

    renderAllSections();
  }

  window.toggleLang = function (lang) { applyLanguage(lang, true); };

  window.__AAVA_STUDIO__ = {
    getData: function () { return siteData; },
    setData: function (next) {
      siteData = next;
      renderAllSections();
    },
    rerender: renderAllSections,
    getLang: function () { return currentLang; },
    setLang: applyLanguage,
    getActiveSpaMenuTab: function () { return activeSpaMenuTab; },
    setSpaMenuTab: function (cat) {
      activeSpaMenuTab = cat || 'overview';
      renderDetailedSpaLedger();
      notifyRendered();
    },
    getActiveFolioTabIndex: function () {
      if (!siteData || !siteData.folioTabs) return 0;
      var idx = siteData.folioTabs.findIndex(function (tab, i) {
        return safeItemId(tab, 'tab', i) === activeFolioTab;
      });
      return idx >= 0 ? idx : 0;
    },
    openCampaignEditor: function () {
      openCampaignPopup(true);
      notifyRendered();
    },
    closeCampaignEditor: function () {
      closeCampaignPopup(false);
    }
  };

  /* ------------------------------------------------------------------------
   * 7. Live Helsinki Opening Hours
   * ------------------------------------------------------------------------ */
  function parseHhMm(str) {
    var parts = String(str || '00:00').split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1] || '0', 10);
  }

  function updateLiveHours() {
    var headerStatus = document.getElementById('header-hours-status');
    var headerText = document.getElementById('header-hours-text');
    var badge = document.getElementById('live-hours-badge');
    var badgeText = document.getElementById('live-hours-badge-text');

    try {
      var now = new Date();
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Helsinki',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      var weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      var weekdayIdx = 1;
      var weekdayShort = 'Mon';
      var hour = 0;
      var minute = 0;
      parts.forEach(function (p) {
        if (p.type === 'weekday' && weekdayMap[p.value] !== undefined) {
          weekdayIdx = weekdayMap[p.value];
          weekdayShort = p.value;
        }
        if (p.type === 'hour') hour = parseInt(p.value, 10);
        if (p.type === 'minute') minute = parseInt(p.value, 10);
      });

      var mins = hour * 60 + minute;
      var hoursList = (siteData && siteData.meta && siteData.meta.hours) ? siteData.meta.hours : [];
      var todayRule = hoursList.find(function (row) {
        if (!Array.isArray(row.days)) return false;
        return row.days.some(function (d) {
          if (typeof d === 'number') return d === weekdayIdx;
          return String(d).slice(0, 3).toLowerCase() === weekdayShort.toLowerCase();
        });
      }) || { open: '09:00', close: '20:00', time: '09:00 - 20:00' };

      var openMins = parseHhMm(todayRule.open);
      var closeMins = parseHhMm(todayRule.close);
      var todayWindow = formatHoursRange(todayRule);
      var isOpen = mins >= openMins && mins < closeMins;

      if (headerStatus && headerText) {
        headerStatus.classList.toggle('is-open', isOpen);
        headerText.textContent = (isOpen ? UI_COPY[currentLang].openPrefix : UI_COPY[currentLang].closedTodayPrefix) + ' ' + todayWindow;
      }
      if (badge && badgeText) {
        badge.classList.toggle('is-open', isOpen);
        badgeText.textContent = isOpen ? UI_COPY[currentLang].openBadge : UI_COPY[currentLang].closedBadge;
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
   * 8. Theme Toggle + Mobile Drawer + Accessible Form
   * ------------------------------------------------------------------------ */
  // The header switch shows on tablet and desktop; on phones the same switch sits in the menu drawer.
  function updateThemeLabel() {
    var isLight = document.documentElement.getAttribute('data-theme') === 'light';
    var label = isLight ? UI_COPY[currentLang].themeDark : UI_COPY[currentLang].themeLight;
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', label);
    }
    var drawerBtn = document.getElementById('drawer-theme-toggle');
    if (drawerBtn) {
      drawerBtn.setAttribute('aria-pressed', String(isLight));
      var text = drawerBtn.querySelector('.drawer-theme-label');
      if (text && label) text.textContent = label;
    }
  }

  function initThemeToggle() {
    var toggle = function () {
      var isLight = document.documentElement.getAttribute('data-theme') === 'light';
      var next = isLight ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem(STORAGE_THEME, next);
      } catch (_) {}
      updateThemeLabel();
    };
    ['theme-toggle', 'drawer-theme-toggle'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', toggle);
    });
  }

  function initMobileMenu() {
    var btn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-drawer');
    if (!btn || !drawer) return;

    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? UI_COPY[currentLang].menuClose : UI_COPY[currentLang].menuOpen);
      var useEl = btn.querySelector('use');
      if (useEl) useEl.setAttribute('href', open ? '#ph-x' : '#ph-list');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    btn.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    // The drawer itself is the dimmed page around the panel: a tap there closes the menu
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });
  }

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

    function setError(input, errId, msg) {
      var err = document.getElementById(errId);
      if (!err) return;
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        err.textContent = msg;
        err.classList.add('is-visible');
      } else {
        input.removeAttribute('aria-invalid');
        err.textContent = '';
        err.classList.remove('is-visible');
      }
    }

    [
      [nameInput, 'err-name'],
      [phoneInput, 'err-phone'],
      [messageInput, 'err-message']
    ].forEach(function (pair) {
      pair[0].addEventListener('input', function () {
        setError(pair[0], pair[1], '');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      if (!nameInput.value.trim()) {
        setError(nameInput, 'err-name', UI_COPY[currentLang].errName);
        valid = false;
      } else {
        setError(nameInput, 'err-name', '');
      }

      if (!phoneInput.value.trim() || phoneInput.value.replace(/[^0-9+]/g, '').length < 6) {
        setError(phoneInput, 'err-phone', UI_COPY[currentLang].errPhone);
        valid = false;
      } else {
        setError(phoneInput, 'err-phone', '');
      }

      if (!messageInput.value.trim()) {
        setError(messageInput, 'err-message', UI_COPY[currentLang].errMessage);
        valid = false;
      } else {
        setError(messageInput, 'err-message', '');
      }

      if (!valid) {
        var bad = form.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        return;
      }

      submitBtn.disabled = true;
      submitLabel.textContent = UI_COPY[currentLang].submitting;
      feedback.classList.remove('is-visible');

      if (window.location.protocol === 'file:') {
        window.setTimeout(function () {
          submitBtn.disabled = false;
          submitLabel.textContent = UI_COPY[currentLang].submitIdle;
          feedbackText.textContent = UI_COPY[currentLang].successDemo;
          feedback.classList.add('is-visible');
          form.reset();
        }, 380);
        return;
      }

      var formData = new FormData(form);
      var body = new URLSearchParams();
      formData.forEach(function (val, key) {
        body.append(key, String(val));
      });

      window.fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          submitBtn.disabled = false;
          submitLabel.textContent = UI_COPY[currentLang].submitIdle;
          feedbackText.textContent = UI_COPY[currentLang].successLive;
          feedback.classList.add('is-visible');
          form.reset();
        })
        .catch(function () {
          submitBtn.disabled = false;
          submitLabel.textContent = UI_COPY[currentLang].submitIdle;
          feedbackText.textContent = UI_COPY[currentLang].submitError;
          feedback.classList.add('is-visible');
        });
    });
  }

  /* ------------------------------------------------------------------------
   * Bootstrap
   * ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    loadSiteContent().then(function () {
      var savedLang = 'fi';
      try {
        var params = new URLSearchParams(window.location.search);
        var urlLang = params.get('lang');
        var storedLang = localStorage.getItem(STORAGE_LANG);
        savedLang = (urlLang === 'fi' || urlLang === 'en' || urlLang === 'vi')
          ? urlLang
          : ((storedLang === 'fi' || storedLang === 'en' || storedLang === 'vi') ? storedLang : 'fi');
      } catch (_) {}

      applyLanguage(savedLang);
      initThemeToggle();
      initMobileMenu();
      initGiftPocketActions();
      initTimmaBooking();
      initForm();
      initCampaignPopup();

      var btnEn = document.getElementById('btn-en');
      var btnFi = document.getElementById('btn-fi');
      var btnVi = document.getElementById('btn-vi');
      if (btnEn) btnEn.addEventListener('click', function () { applyLanguage('en', true); });
      if (btnFi) btnFi.addEventListener('click', function () { applyLanguage('fi', true); });
      if (btnVi) btnVi.addEventListener('click', function () { applyLanguage('vi', true); });

      document.querySelectorAll('.filter-pill[data-target]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyFlowerFilter(btn.dataset.target, true);
        });
      });

      var resetBtn = document.getElementById('reset-filter-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () { applyFlowerFilter('all', true); });
      }

      document.querySelectorAll('.nail-filter-pill').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyNailFilter(btn.getAttribute('data-nail-target'), true);
        });
      });

      var resetNailBtn = document.getElementById('reset-nail-filter-btn');
      if (resetNailBtn) {
        resetNailBtn.addEventListener('click', function () { applyNailFilter('all', true); });
      }

      var motion = getMotion();
      if (motion && typeof motion.init === 'function') {
        motion.init();
      }

      // Handle cross-page deep links from nails.html (?pair=..., ?service=..., ?note=...)
      try {
        var qsPrefill = new URLSearchParams(window.location.search);
        var pairParam = qsPrefill.get('pair');
        var svcParam = qsPrefill.get('service');
        var noteParam = qsPrefill.get('note');
        if (pairParam && document.getElementById('gift-treatment')) {
          pairTreatmentInPocket(pairParam, false);
        }
        if ((svcParam || noteParam) && document.getElementById('inquiry-form')) {
          prefillAndScrollToForm(svcParam || 'giftcard', noteParam || '');
        }
      } catch (_) {}

      // Lazy-load On-Page Owner Visual Editor ONLY when ?edit=1 is active (0 KB for visitors)
      var shouldLoadEditor = false;
      try {
        var qs = new URLSearchParams(window.location.search);
        shouldLoadEditor = qs.get('edit') === '1' || sessionStorage.getItem('aava-edit-mode') === '1';
      } catch (_) {}

      if (shouldLoadEditor) {
        var editorCss = document.createElement('link');
        editorCss.rel = 'stylesheet';
        editorCss.href = ASSET_BASE + '/assets/css/editor.css';
        document.head.appendChild(editorCss);

        var editorScript = document.createElement('script');
        editorScript.src = ASSET_BASE + '/assets/js/editor.js';
        editorScript.defer = true;
        document.body.appendChild(editorScript);
      }
    });
  });
})();
