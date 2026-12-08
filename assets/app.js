/* Aava Floristi & Spa - Studio Menu Folio Interactive Controller
 * Hydrates editable content from Pages CMS data/*.json files (with offline fallback),
 * manages the 2-in-1 Gift Card Composer, EN/FI bilingual state, toggleable
 * Campaign Pop-up, live Helsinki hours, floral category filtering, and form states.
 */

(function () {
  'use strict';

  var STORAGE_LANG = 'aava-lang';
  var STORAGE_THEME = 'aava-theme-v3';
  var SESSION_POPUP_DISMISSED = 'aava-campaign-dismissed';
  var SESSION_BANNER_DISMISSED = 'aava-banner-dismissed';

  var currentLang = 'en';
  var siteData = window.AAVA_FALLBACK_CONTENT || null;
  var activeFolioTab = 'bouquets';
  var activeFlowerCategory = 'all';
  var activeNailCategory = 'all';
  var activeSpaMenuTab = (document.body && document.body.getAttribute('data-page') === 'nails') ? 'kadet-kynnet' : 'overview';
  var activePanelMode = 'booking';
  var activeBookingCat = 'jalkahoidot';
  var selectedBookingItemId = '';
  var selectedBookingAddons = [];
  var selectedBookingStaffId = 'any';
  var selectedBookingDate = '';
  var selectedBookingTime = '';
  var bookingSlotsCache = [];
  var bookingSlotsLoading = false;
  var bookingLiveMode = false;
  var lastBookingConfirmation = null;
  var availabilityReqSeq = 0;
  var lastGiftTotal = null;

  function getMotion() {
    return window.__AAVA_MOTION__ || null;
  }

  function normalizeCategoryId(raw) {
    var key = String(raw || '').trim();
    if (key === 'pedicures') return 'jalkahoidot';
    if (key === 'hands') return 'kadet-kynnet';
    if (key === 'headspa') return 'hius-paanahan-hoito';
    if (key === 'massage') return 'thaihieronta';
    return key;
  }

  var UI_COPY = {
    en: {
      pageTitle: 'Aava Floristi & Spa | Flowers, Nails & Quiet Spa in Finland',
      nailsPageTitle: 'Nails, Pedicure & Spa Lookbook | Aava Floristi & Spa',
      openPrefix: 'Open today',
      closedTodayPrefix: 'Closed now · Today',
      openBadge: 'Open now',
      closedBadge: 'Closed now',
      guideTotal: 'Total',
      includeRequest: 'Inquire',
      bookLook: 'Book this look',
      pairGiftCard: 'Pair in Gift Card',
      bookNow: 'Book',
      bouquetsShort: 'Bouquets',
      kahviIncluded: 'Warm Kahvi Included',
      submitting: 'Sending...',
      submitIdle: 'Send Request',
      errName: 'Please enter your name.',
      errPhone: 'Please enter a valid phone number.',
      errMessage: 'Please share a brief note about your gift card, bouquet, or appointment.',
      successLive: 'Thank you! Your request has been sent. We will confirm with you shortly.',
      successDemo: 'Thank you! Your request was recorded in this offline preview. Live submissions are emailed to the salon.',
      submitError: 'Could not send right now. Please call or WhatsApp us directly.',
      themeDark: 'Switch to evening conservatory mode',
      themeLight: 'Switch to daylight mode',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      popupClose: 'Close seasonal offer',
      bannerDismiss: 'Dismiss campaign banner',
      customBouquetPrefill: 'Custom bouquet request. Occasion, preferred colors, and budget: ',
      giftCardMessage: function (bouquet, treatment, total) {
        return '2-in-1 Gift Card request: ' + bouquet + ' + ' + treatment + ' (Guide total: ' + total + '€). Preferred pickup date: ';
      },
      flowerMessage: function (title) {
        return 'Inquiry about ' + title + '. Preferred pickup date or color mood: ';
      },
      spaMessage: function (title, price) {
        return 'Appointment request for ' + title + ' (' + price + '). Preferred day and time: ';
      },
      nailLookMessage: function (title) {
        return 'Nail/Spa appointment inquiry inspired by "' + title + '". Preferred day and time: ';
      },
      bookingSummary: function (title, price, dateStr, timeStr) {
        return 'Selected: ' + title + ' (' + price + ') on ' + dateStr + ' at ' + timeStr;
      },
      bookingPrefill: function (catLabel, title, price, dateStr, timeStr) {
        return 'Appointment Request (' + catLabel + '): ' + title + ' (' + price + '). Preferred date & time: ' + dateStr + ' at ' + timeStr + '. Additional notes: ';
      },
      timmaIframeTitle: 'Live Timma booking calendar for Aava Floristi & Spa',
      weekdayHoursNote: 'Mon-Fri 09:00 - 19:00 · Sat-Sun 09:00 - 16:00',
      weekendHoursNote: 'Weekend closing at 16:00 (17:00 slot closed)',
      featuredTab: 'Featured',
      addonsTitle: 'Nail Art & Extension Add-ons (Lisäpalvelut)',
      addonsNote: 'Add any finish when booking Hands/Nails',
      servicesCount: function (n) { return n + (n === 1 ? ' service' : ' services'); },
      anySpecialist: 'Any available',
      liveCalendarPill: 'Live Calendar · 0% Fee',
      directBookingPill: 'Direct Studio Booking',
      checkingTimes: 'Checking open times...',
      noSlotsDay: 'No open times left on this date. Please choose another day.',
      slotsCount: function (n, live) {
        return n + (n === 1 ? ' open time' : ' open times') + (live ? ' · synced live with studio calendar' : ' · Helsinki time');
      },
      errBookingEmail: 'Please enter a valid email address (or leave blank).',
      errBookingSlot: 'Please pick an available time slot.',
      confirmingBooking: 'Confirming...',
      confirmBookingBtn: 'Confirm Booking',
      confirmedLiveTitle: 'Booking Confirmed',
      confirmedFallbackTitle: 'Booking Request Received',
      confirmedLiveCopy: function (emailSent) {
        return emailSent
          ? 'Your appointment is locked into our studio calendar and a confirmation email with calendar invite is on the way. Warm kahvi awaits!'
          : 'Your appointment is locked into our studio calendar. Save the calendar invite below or send yourself a WhatsApp copy — warm kahvi awaits!';
      },
      confirmedFallbackCopy: 'Your booking details have been sent directly to Aava Floristi & Spa. We will confirm your exact slot shortly — or tap WhatsApp below for an instant reply.',
      lblService: 'Treatment',
      lblAddons: 'Add-ons',
      lblSpecialist: 'Specialist',
      lblWhen: 'Date & Time',
      lblPrice: 'Total Price',
      lblLocation: 'Location'
    },
    fi: {
      pageTitle: 'Aava Floristi & Spa | Kukkakauppa, Kynnet & Hyvinvointi',
      nailsPageTitle: 'Kynnet, Jalkahoito & Spa-galleria | Aava Floristi & Spa',
      openPrefix: 'Avoinna tänään',
      closedTodayPrefix: 'Suljettu nyt · Tänään',
      openBadge: 'Avoinna nyt',
      closedBadge: 'Suljettu nyt',
      guideTotal: 'Yhteensä',
      includeRequest: 'Kysy lisää',
      bookLook: 'Varaa tyyli',
      pairGiftCard: 'Liitä lahjakorttiin',
      bookNow: 'Varaa',
      bouquetsShort: 'Kimput',
      kahviIncluded: 'Lämmin kahvi sisältyy',
      submitting: 'Lähetetään...',
      submitIdle: 'Lähetä pyyntö',
      errName: 'Kirjoita nimesi.',
      errPhone: 'Kirjoita toimiva puhelinnumero.',
      errMessage: 'Kerro lyhyesti lahjakortti-, kukka- tai ajanvaraustoiveestasi.',
      successLive: 'Kiitos! Pyyntösi on lähetetty. Vahvistamme sinulle pian.',
      successDemo: 'Kiitos! Pyyntösi tallennettiin esikatselussa. Julkaistuna viestit lähetetään suoraan salongin sähköpostiin.',
      submitError: 'Lähetys epäonnistui juuri nyt. Voit soittaa tai lähettää WhatsApp-viestin suoraan.',
      themeDark: 'Vaihda iltatilaan',
      themeLight: 'Vaihda vaaleaan päivätilaan',
      menuOpen: 'Avaa valikko',
      menuClose: 'Sulje valikko',
      popupClose: 'Sulje kausikampanja',
      bannerDismiss: 'Piilota kampanjapalkki',
      customBouquetPrefill: 'Toivekimppupyyntö. Tilaisuus, lempivärit ja budjetti: ',
      giftCardMessage: function (bouquet, treatment, total) {
        return '2-in-1 Lahjakorttipyyntö: ' + bouquet + ' + ' + treatment + ' (Arvio: ' + total + '€). Toivottu noutopäivä: ';
      },
      flowerMessage: function (title) {
        return 'Tiedustelu: ' + title + '. Toivottu noutopäivä tai värisävy: ';
      },
      spaMessage: function (title, price) {
        return 'Ajanvarauspyyntö: ' + title + ' (' + price + '). Toivottu päivä ja aika: ';
      },
      nailLookMessage: function (title) {
        return 'Kynsi-/Spa-ajanvaraus tyylillä "' + title + '". Toivottu päivä ja aika: ';
      },
      bookingSummary: function (title, price, dateStr, timeStr) {
        return 'Valittu: ' + title + ' (' + price + ') · ' + dateStr + ' klo ' + timeStr;
      },
      bookingPrefill: function (catLabel, title, price, dateStr, timeStr) {
        return 'Ajanvarauspyyntö (' + catLabel + '): ' + title + ' (' + price + '). Toivottu päivä ja aika: ' + dateStr + ' klo ' + timeStr + '. Lisätiedot: ';
      },
      timmaIframeTitle: 'Aava Floristi & Span sähköinen Timma-ajanvarauskalenteri',
      weekdayHoursNote: 'Ma-Pe 09:00 - 19:00 · La-Su 09:00 - 16:00',
      weekendHoursNote: 'Viikonloppuisin suljemme klo 16:00 (klo 17:00 ei varattavissa)',
      featuredTab: 'Suosituimmat',
      addonsTitle: 'Lisäpalvelut (Kädet/kynnet)',
      addonsNote: 'Valittavissa kynsipalvelun yhteyteen',
      servicesCount: function (n) { return n + (n === 1 ? ' palvelu' : ' palvelua'); },
      anySpecialist: 'Kuka tahansa',
      liveCalendarPill: 'Reaaliaikainen kalenteri',
      directBookingPill: 'Suora nettiajanvaraus',
      checkingTimes: 'Tarkistetaan vapaita aikoja...',
      noSlotsDay: 'Ei vapaita aikoja tälle päivälle. Valitse toinen päivämäärä.',
      slotsCount: function (n, live) {
        return n + (n === 1 ? ' vapaa aika' : ' vapaata aikaa') + (live ? ' · reaaliaikainen kalenteri' : ' · Suomen aikaa');
      },
      errBookingEmail: 'Tarkista sähköpostiosoite (tai jätä tyhjäksi).',
      errBookingSlot: 'Valitse vapaa kellonaika.',
      confirmingBooking: 'Vahvistetaan...',
      confirmBookingBtn: 'Vahvista varaus',
      confirmedLiveTitle: 'Varaus vahvistettu',
      confirmedFallbackTitle: 'Varauspyyntö vastaanotettu',
      confirmedLiveCopy: function (emailSent) {
        return emailSent
          ? 'Aikasi on varattu kalenteriimme ja vahvistusviesti kalenterikutsuineen on lähetetty sähköpostiisi. Lämmin kahvi odottaa!'
          : 'Aikasi on varattu kalenteriimme. Voit tallentaa kalenterikutsun alta tai lähettää kopion WhatsAppilla — lämmin kahvi odottaa!';
      },
      confirmedFallbackCopy: 'Varauksesi tiedot on lähetetty suoraan Aava Floristi & Spalle. Vahvistamme aikasi pian — tai voit laittaa viestin suoraan WhatsAppilla alta.',
      lblService: 'Hoito',
      lblAddons: 'Lisäpalvelut',
      lblSpecialist: 'Tekijä',
      lblWhen: 'Aika',
      lblPrice: 'Hinta yhteensä',
      lblLocation: 'Sijainti'
    }
  };

  function t(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[currentLang] || obj.en || '';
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
    if (trimmed.charAt(0) === '/') return '.' + trimmed;
    return trimmed;
  }

  function derivePhoneHref(display, fallback) {
    var cleaned = String(display || '').replace(/[^0-9+]/g, '');
    if (cleaned.length >= 5) return 'tel:' + cleaned;
    return fallback || '#visit';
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
      fetchJsonFile('./data/shop.json'),
      fetchJsonFile('./data/campaign.json'),
      fetchJsonFile('./data/flowers.json'),
      fetchJsonFile('./data/spa.json'),
      fetchJsonFile('./data/gift-story.json'),
      fetchJsonFile('./data/booking.json').catch(function () { return (siteData && siteData.booking) || {}; })
    ])
      .then(function (parts) {
        var shop = parts[0] || {};
        var campaign = parts[1] || {};
        var flowersData = parts[2] || {};
        var spa = parts[3] || {};
        var giftStory = parts[4] || {};
        var bookingCfg = parts[5] || {};
        siteData = {
          meta: shop,
          campaignPopup: campaign,
          folioTabs: flowersData.folioTabs || [],
          flowers: flowersData.items || [],
          spa: spa,
          giftBuilder: giftStory.giftBuilder || { bouquets: [], treatments: [] },
          story: giftStory.story || {},
          booking: bookingCfg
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

  function updateGiftTotal() {
    var bouquetSelect = document.getElementById('gift-bouquet');
    var treatmentSelect = document.getElementById('gift-treatment');
    var totalEl = document.getElementById('gift-total-amount');
    var totalLabel = document.getElementById('gift-total-label');
    if (!bouquetSelect || !treatmentSelect || !totalEl) return;

    var bOpt = bouquetSelect.options[bouquetSelect.selectedIndex];
    var tOpt = treatmentSelect.options[treatmentSelect.selectedIndex];
    var sum = (bOpt ? parseInt(bOpt.getAttribute('data-price') || '0', 10) : 0) +
              (tOpt ? parseInt(tOpt.getAttribute('data-price') || '0', 10) : 0);

    if (totalLabel) totalLabel.textContent = UI_COPY[currentLang].guideTotal;
    var motion = getMotion();
    if (lastGiftTotal !== null && lastGiftTotal !== sum && motion && typeof motion.animateGiftTotal === 'function') {
      motion.animateGiftTotal(totalEl, lastGiftTotal, sum, document.getElementById('gift-pocket'));
    } else {
      totalEl.textContent = sum + '€';
    }
    lastGiftTotal = sum;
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

    // 2. v3 Bottom Hero Pricing Strip
    var heroStrip = document.getElementById('hero-price-list');
    if (heroStrip) {
      var bouquetDetail = (siteData.folioTabs && siteData.folioTabs[0]) ? t(siteData.folioTabs[0].ledgerDetail) : '25€ - 45€';
      var rows = [
        '<li class="hero-price-item">' +
          '<a href="#flowers">' +
            '<span>' + escapeHtml(UI_COPY[currentLang].bouquetsShort) + '</span>' +
            '<span class="hero-price-val tabular-nums" data-hero-bouquet-price="1">' + escapeHtml(bouquetDetail) + '</span>' +
          '</a>' +
        '</li>'
      ];

      siteData.spa.treatments.forEach(function (item, idx) {
        var id = safeItemId(item, 'spa', idx);
        rows.push(
          '<li class="hero-price-item" data-spa-index="' + idx + '">' +
            '<button type="button" data-pair-treatment="' + escapeHtml(id) + '">' +
              '<span class="hero-strip-name">' + escapeHtml(t(item.shortTitle || item.title)) + '</span>' +
              '<span class="hero-price-val tabular-nums">' + escapeHtml(item.price) + '</span>' +
            '</button>' +
          '</li>'
        );
      });

      rows.push(
        '<li class="hero-price-item">' +
          '<span class="hero-price-kahvi">' +
            '<svg class="icon icon-sm" aria-hidden="true"><use href="#ph-coffee"/></svg>' +
            '<span>' + escapeHtml(UI_COPY[currentLang].kahviIncluded) + '</span>' +
          '</span>' +
        '</li>'
      );

      heroStrip.innerHTML = rows.join('');
      heroStrip.querySelectorAll('[data-pair-treatment]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (document.body.classList.contains('aava-edit-active')) return;
          pairTreatmentInPocket(btn.getAttribute('data-pair-treatment'), false);
        });
      });
    }
  }

  function renderSpaLookbookTeaser() {
    var teaser = document.getElementById('spa-lookbook-teaser');
    if (!teaser || !siteData || !siteData.spa || !Array.isArray(siteData.spa.gallery)) return;
    var preview = siteData.spa.gallery.slice(0, 3);
    teaser.innerHTML = preview.map(function (item) {
      return (
        '<a href="nails.html" class="lookbook-teaser-thumb" aria-label="' + escapeHtml(t(item.title)) + '">' +
          '<img src="' + escapeHtml(resolveImagePath(item.image)) + '" alt="' + escapeHtml(t(item.imageAlt || item.title)) + '" width="768" height="1024">' +
        '</a>'
      );
    }).join('');
  }

  function renderNailLookbookGallery() {
    var grid = document.getElementById('nail-gallery-grid');
    if (!grid || !siteData || !siteData.spa || !Array.isArray(siteData.spa.gallery)) return;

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
              '<button type="button" class="catalog-action" data-book-look="' + escapeHtml(id) + '">' + escapeHtml(UI_COPY[currentLang].bookLook) + '</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-book-look]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (document.body.classList.contains('aava-edit-active')) return;
        var lookId = btn.getAttribute('data-book-look');
        var item = siteData.spa.gallery.find(function (g, i) { return safeItemId(g, 'nail', i) === lookId; });
        if (!item) return;
        var svc = item.serviceOption || 'nails';
        var bookCat = item.category === 'pedicure-spa' ? 'jalkahoidot' : 'kadet-kynnet';
        var note = UI_COPY[currentLang].nailLookMessage(t(item.title));
        window.location.href = 'index.html?bookCat=' + encodeURIComponent(bookCat) + '&service=' + encodeURIComponent(svc) + '&note=' + encodeURIComponent(note) + '#visit';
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
              '<button type="button" class="catalog-action" data-inquire-flower="' + escapeHtml(itemId) + '">' + escapeHtml(UI_COPY[currentLang].includeRequest) + '</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    grid.querySelectorAll('[data-inquire-flower]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var flowerId = btn.getAttribute('data-inquire-flower');
        var item = siteData.flowers.find(function (f, idx) { return safeItemId(f, 'flower', idx) === flowerId; });
        if (!item) return;
        var serviceVal = (item.categories || []).indexOf('plants') !== -1 ? 'plants' : (flowerId === 'celebrations' ? 'events' : 'bouquet');
        prefillAndScrollToForm(serviceVal, UI_COPY[currentLang].flowerMessage(t(item.title)));
      });
    });

    applyFlowerFilter(activeFlowerCategory, false);
  }

  function mapTreatmentToBookingTarget(item, catId) {
    var normCat = normalizeCategoryId(catId);
    if (normCat && normCat !== 'overview') {
      return { cat: normCat, itemId: item && item.id ? item.id : '' };
    }
    var id = item && item.id ? item.id : '';
    if (id === 'spa-pedicure') return { cat: 'jalkahoidot', itemId: 'spa-jalkahoito' };
    if (id === 'gel-manicure' || id === 'gel-polish') return { cat: 'kadet-kynnet', itemId: 'geelilakkaus-uudet' };
    if (id === 'gel-nails') return { cat: 'kadet-kynnet', itemId: 'rakennekynnet-uudet-uv' };
    if (id === 'head-spa') return { cat: 'hius-paanahan-hoito', itemId: 'head-spa-classic' };
    if (id === 'relaxing-massage') return { cat: 'thaihieronta', itemId: 'thaihieronta-45' };
    return { cat: item && item.serviceOption === 'spa' ? 'hius-paanahan-hoito' : 'jalkahoidot', itemId: '' };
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
          '<span class="spa-cat-meta-count tabular-nums">' + escapeHtml(UI_COPY[currentLang].servicesCount(rowsToRender.length)) + '</span>';
      } else {
        metaBar.hidden = true;
        metaBar.innerHTML = '';
      }
    }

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
            '<button type="button" class="btn btn-primary btn-sm" data-book-spa="' + escapeHtml(id) + '">' + escapeHtml(UI_COPY[currentLang].bookNow) + '</button>' +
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
          window.location.href = 'index.html?pair=' + encodeURIComponent(trId) + '#gift-pocket';
          return;
        }
        pairTreatmentInPocket(trId, true, item);
      });
    });

    list.querySelectorAll('[data-book-spa]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (document.body.classList.contains('aava-edit-active')) return;
        var id = btn.getAttribute('data-book-spa');
        var item = rowsToRender.find(function (x, idx) {
          return safeItemId(x, isOverview ? 'spa' : activeCategoryObj.id, idx) === id;
        });
        if (!item) return;
        var target = mapTreatmentToBookingTarget(item, isOverview ? 'overview' : activeCategoryObj.id);
        var svc = (!isOverview && activeCategoryObj.serviceOption) ? activeCategoryObj.serviceOption : (item.serviceOption || 'nails');
        if (!document.getElementById('timma-booking-pane')) {
          var msg = UI_COPY[currentLang].spaMessage(t(item.title), item.price);
          window.location.href = 'index.html?bookCat=' + encodeURIComponent(target.cat) + '&bookItem=' + encodeURIComponent(target.itemId) + '&service=' + encodeURIComponent(svc) + '&note=' + encodeURIComponent(msg) + '#visit';
          return;
        }
        openBookingForTarget(target.cat, target.itemId, svc);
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

    var timmaHref = (siteData.meta && siteData.meta.timmaUrl) || 'https://timma.fi/yritys/aava-floristi-sincere-9-master';
    var showTimma = !!(siteData.booking && siteData.booking.showTimmaFallback);
    var lookbookTimma = document.getElementById('lookbook-timma-link');
    var bookingTimma = document.getElementById('booking-timma-link');
    if (lookbookTimma) {
      lookbookTimma.setAttribute('href', timmaHref);
      lookbookTimma.hidden = !showTimma;
    }
    if (bookingTimma) {
      bookingTimma.setAttribute('href', timmaHref);
      bookingTimma.hidden = !showTimma;
    }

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

  function formatLocalYyyyMmDd(dateObj) {
    var y = dateObj.getFullYear();
    var m = String(dateObj.getMonth() + 1);
    var d = String(dateObj.getDate());
    if (m.length < 2) m = '0' + m;
    if (d.length < 2) d = '0' + d;
    return y + '-' + m + '-' + d;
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

  function isWeekendDateStr(dateStr) {
    if (!dateStr) return false;
    var parsed = new Date(dateStr + 'T12:00:00');
    if (isNaN(parsed.getTime())) return false;
    var day = parsed.getDay();
    return day === 0 || day === 6;
  }

  function parseDurationMinClient(durStr) {
    var m = String(durStr || '').match(/(\d+)/);
    var val = m ? parseInt(m[1], 10) : 45;
    return val >= 15 && val <= 240 ? val : 45;
  }

  function parseEuroClient(priceStr) {
    var m = String(priceStr || '').match(/(\d+(?:[.,]\d+)?)/);
    return m ? parseFloat(m[1].replace(',', '.')) : 0;
  }

  function formatBookingPriceTotal(item, cat) {
    if (!item) return '';
    var addonsList = Array.isArray(cat && cat.additionalServices) ? cat.additionalServices : [];
    var extra = 0;
    selectedBookingAddons.forEach(function (idx) {
      if (addonsList[idx]) extra += parseEuroClient(addonsList[idx].price);
    });
    if (!extra) return item.price || '';
    var base = parseEuroClient(item.price);
    if (!base) return (item.price || '') + ' + ' + extra + '€';
    var prefix = /^alk\./i.test(String(item.price || '').trim()) ? 'alk. ' : '';
    var total = Math.round((base + extra) * 100) / 100;
    return prefix + total + '€';
  }

  function getBookingEligibleStaff(categoryId) {
    var cfg = (siteData && siteData.booking) || {};
    var staff = Array.isArray(cfg.staff) ? cfg.staff : [];
    return staff.filter(function (s) {
      return !Array.isArray(s.categories) || !s.categories.length || s.categories.indexOf(categoryId) !== -1;
    });
  }

  function formatMinHhMm(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function computeLocalPreviewSlots(dateStr, durationMin, categoryId, staffId) {
    var cfg = (siteData && siteData.booking) || {};
    var interval = Math.max(15, Number(cfg.slotIntervalMin) || 30);
    var weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var parsed = new Date(dateStr + 'T12:00:00');
    if (isNaN(parsed.getTime())) return [];
    var wd = weekdays[parsed.getDay()];

    var hoursRows = (siteData && siteData.meta && siteData.meta.hours) || [];
    var dayRule = hoursRows.find(function (r) {
      return Array.isArray(r.days) && r.days.indexOf(wd) !== -1;
    }) || { open: '09:00', close: (wd === 'Sat' || wd === 'Sun') ? '16:00' : '19:00' };

    var shopOpen = parseHhMm(dayRule.open || '09:00');
    var shopClose = parseHhMm(dayRule.close || '19:00');
    var eligible = getBookingEligibleStaff(categoryId);
    if (staffId && staffId !== 'any') {
      eligible = eligible.filter(function (s) { return s.id === staffId; });
    }
    if (!eligible.length) {
      eligible = [{ id: 'studio', name: 'Aava Studio', hours: null }];
    }

    var minStart = Infinity;
    var maxEnd = -Infinity;
    var windows = [];
    eligible.forEach(function (member) {
      var mh = member.hours && member.hours[wd];
      if (member.hours && mh === null) return;
      var sMin = mh ? Math.max(shopOpen, parseHhMm(mh[0])) : shopOpen;
      var eMin = mh ? Math.min(shopClose, parseHhMm(mh[1])) : shopClose;
      if (eMin - sMin < durationMin) return;
      windows.push({ id: member.id, start: sMin, end: eMin });
      if (sMin < minStart) minStart = sMin;
      if (eMin > maxEnd) maxEnd = eMin;
    });

    if (!windows.length) return [];
    var out = [];
    for (var tMin = minStart; tMin + durationMin <= maxEnd; tMin += interval) {
      var free = windows.filter(function (w) { return tMin >= w.start && tMin + durationMin <= w.end; }).map(function (w) { return w.id; });
      if (free.length) {
        out.push({ time: formatMinHhMm(tMin), availableStaffIds: free });
      }
    }
    return out;
  }

  function buildClientIcs(conf) {
    if (conf && conf.icsContent) return conf.icsContent;
    var dt = conf.date || formatLocalYyyyMmDd(new Date());
    var tm = conf.time || '10:00';
    var start = new Date(dt + 'T' + tm + ':00');
    var end = new Date(start.getTime() + (Number(conf.durationMin) || 45) * 60000);
    function stamp(d) {
      return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    }
    var addr = (siteData && siteData.meta && t(siteData.meta.addressLine)) || 'Puistolantori 1, 00760 Helsinki';
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Aava Floristi & Spa//Web Booking//EN',
      'BEGIN:VEVENT',
      'UID:' + (conf.bookingRef || 'aava').toLowerCase() + '@aavafloristi.fi',
      'DTSTAMP:' + stamp(new Date()),
      'DTSTART:' + stamp(start),
      'DTEND:' + stamp(end),
      'SUMMARY:Aava Floristi & Spa: ' + (conf.serviceTitle || ''),
      'LOCATION:' + addr,
      'DESCRIPTION:' + (conf.bookingRef ? 'Ref ' + conf.bookingRef + ' · ' : '') + (conf.staffName || ''),
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }

  function buildWhatsAppBookingUrl(cat, item, priceTotal) {
    var waNum = (siteData && siteData.booking && siteData.booking.whatsappNumber) || '358413191686';
    var addonsList = Array.isArray(cat && cat.additionalServices) ? cat.additionalServices : [];
    var addonText = selectedBookingAddons.map(function (i) { return addonsList[i] ? t(addonsList[i].title) : ''; }).filter(Boolean).join(', ');
    var staffObj = getBookingEligibleStaff(cat.id).find(function (s) { return s.id === selectedBookingStaffId; });
    var staffLabel = staffObj ? staffObj.name : UI_COPY[currentLang].anySpecialist;
    var msg = (currentLang === 'fi' ? 'Hei Aava Floristi & Spa! Haluaisin varata ajan: ' : 'Hi Aava Floristi & Spa! I would like to book: ') +
      t(item.title) + (addonText ? ' + ' + addonText : '') + ' (' + priceTotal + ')' +
      ' · ' + staffLabel +
      ' · ' + selectedBookingDate + (selectedBookingTime ? ' ' + selectedBookingTime : '');
    return 'https://wa.me/' + encodeURIComponent(waNum) + '?text=' + encodeURIComponent(msg);
  }

  function renderBookingSlotButtons() {
    var slotGrid = document.getElementById('booking-slot-grid');
    var slotStatus = document.getElementById('booking-slot-status');
    var livePill = document.getElementById('booking-live-pill');
    var livePillText = document.getElementById('booking-live-pill-text');
    if (!slotGrid) return;

    if (livePill && livePillText) {
      livePill.classList.toggle('is-live', bookingLiveMode);
      livePillText.textContent = bookingLiveMode ? UI_COPY[currentLang].liveCalendarPill : UI_COPY[currentLang].directBookingPill;
    }

    if (bookingSlotsLoading) {
      slotGrid.innerHTML = '<div class="time-slot-empty">' + escapeHtml(UI_COPY[currentLang].checkingTimes) + '</div>';
      if (slotStatus) slotStatus.textContent = '';
      return;
    }

    if (!bookingSlotsCache.length) {
      selectedBookingTime = '';
      slotGrid.innerHTML = '<div class="time-slot-empty">' + escapeHtml(UI_COPY[currentLang].noSlotsDay) + '</div>';
      if (slotStatus) slotStatus.textContent = '';
      updateBookingSummaryAndLinks();
      return;
    }

    var stillValid = bookingSlotsCache.some(function (s) { return s.time === selectedBookingTime; });
    if (!stillValid) {
      selectedBookingTime = bookingSlotsCache[0].time;
    }

    slotGrid.innerHTML = bookingSlotsCache.map(function (slot) {
      var pressed = slot.time === selectedBookingTime;
      return (
        '<button type="button" class="time-slot-btn" data-time-slot="' + escapeHtml(slot.time) + '" aria-pressed="' + String(pressed) + '">' +
          escapeHtml(slot.time) +
        '</button>'
      );
    }).join('');

    slotGrid.querySelectorAll('[data-time-slot]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedBookingTime = btn.getAttribute('data-time-slot');
        slotGrid.querySelectorAll('[data-time-slot]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-time-slot') === selectedBookingTime));
        });
        updateBookingSummaryAndLinks();
      });
    });

    if (slotStatus) {
      slotStatus.textContent = UI_COPY[currentLang].slotsCount(bookingSlotsCache.length, bookingLiveMode);
    }
    updateBookingSummaryAndLinks();
  }

  function updateBookingSummaryAndLinks() {
    if (!siteData || !siteData.spa || !Array.isArray(siteData.spa.menuCategories)) return;
    var cat = siteData.spa.menuCategories.find(function (c) { return c.id === activeBookingCat; }) || siteData.spa.menuCategories[0];
    if (!cat || !cat.items || !cat.items.length) return;
    var item = cat.items.find(function (it, idx) { return safeItemId(it, cat.id, idx) === selectedBookingItemId; }) || cat.items[0];
    var priceTotal = formatBookingPriceTotal(item, cat);
    var addonsList = Array.isArray(cat.additionalServices) ? cat.additionalServices : [];
    var addonCount = selectedBookingAddons.filter(function (i) { return !!addonsList[i]; }).length;
    var addonSuffix = addonCount ? (' +' + addonCount + (currentLang === 'fi' ? ' lisäpalvelu' + (addonCount > 1 ? 'a' : '') : ' add-on' + (addonCount > 1 ? 's' : ''))) : '';
    var staffObj = getBookingEligibleStaff(cat.id).find(function (s) { return s.id === selectedBookingStaffId; });
    var staffLabel = staffObj ? staffObj.name : UI_COPY[currentLang].anySpecialist;

    var summaryLine = document.getElementById('booking-summary-line');
    if (summaryLine) {
      if (selectedBookingTime) {
        summaryLine.innerHTML =
          '<strong>' + escapeHtml(UI_COPY[currentLang].bookingSummary(t(item.title) + addonSuffix, priceTotal, selectedBookingDate, selectedBookingTime)) + '</strong>' +
          '<span class="booking-summary-meta"> · ' + escapeHtml(staffLabel) + (item.duration ? ' · ' + escapeHtml(item.duration) : '') + '</span>';
      } else {
        summaryLine.innerHTML = '<strong>' + escapeHtml(t(item.title) + addonSuffix + ' (' + priceTotal + ')') + '</strong>';
      }
    }

    var waLink = document.getElementById('booking-whatsapp-link');
    if (waLink) {
      waLink.setAttribute('href', buildWhatsAppBookingUrl(cat, item, priceTotal));
    }
  }

  function fetchBookingAvailability() {
    if (!siteData || !siteData.spa || !Array.isArray(siteData.spa.menuCategories)) return;
    var cat = siteData.spa.menuCategories.find(function (c) { return c.id === activeBookingCat; }) || siteData.spa.menuCategories[0];
    if (!cat || !cat.items || !cat.items.length) return;
    var item = cat.items.find(function (it, idx) { return safeItemId(it, cat.id, idx) === selectedBookingItemId; }) || cat.items[0];
    var durationMin = parseDurationMinClient(item.duration);

    if (window.location.protocol === 'file:' || typeof window.fetch !== 'function') {
      bookingLiveMode = false;
      bookingSlotsLoading = false;
      bookingSlotsCache = computeLocalPreviewSlots(selectedBookingDate, durationMin, cat.id, selectedBookingStaffId);
      renderBookingSlotButtons();
      return;
    }

    var reqId = ++availabilityReqSeq;
    bookingSlotsLoading = true;
    renderBookingSlotButtons();

    var qs = new URLSearchParams({
      date: selectedBookingDate,
      categoryId: cat.id,
      serviceId: safeItemId(item, cat.id, 0),
      staffId: selectedBookingStaffId || 'any'
    });

    window.fetch('/api/availability?' + qs.toString(), { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (reqId !== availabilityReqSeq) return;
        bookingSlotsLoading = false;
        bookingLiveMode = Boolean(data && data.live);
        bookingSlotsCache = Array.isArray(data && data.slots) ? data.slots : [];
        renderBookingSlotButtons();
      })
      .catch(function () {
        if (reqId !== availabilityReqSeq) return;
        bookingSlotsLoading = false;
        bookingLiveMode = false;
        bookingSlotsCache = computeLocalPreviewSlots(selectedBookingDate, durationMin, cat.id, selectedBookingStaffId);
        renderBookingSlotButtons();
      });
  }

  function renderConfirmationCard() {
    var card = document.getElementById('booking-confirmation-card');
    var form = document.getElementById('timma-custom-picker');
    if (!card || !form) return;

    if (!lastBookingConfirmation) {
      card.hidden = true;
      form.hidden = false;
      return;
    }

    var c = lastBookingConfirmation;
    var copy = UI_COPY[currentLang];
    form.hidden = true;
    card.hidden = false;

    var headEl = document.getElementById('confirm-heading');
    var refEl = document.getElementById('confirm-ref');
    var subEl = document.getElementById('confirm-subcopy');
    var dlEl = document.getElementById('confirm-details');
    var waBtn = document.getElementById('confirm-whatsapp-btn');

    if (headEl) headEl.textContent = c.live ? copy.confirmedLiveTitle : copy.confirmedFallbackTitle;
    if (refEl) refEl.textContent = c.bookingRef ? ('#' + c.bookingRef) : '';
    if (subEl) subEl.textContent = c.live ? copy.confirmedLiveCopy(c.emailSent) : copy.confirmedFallbackCopy;

    var addr = (siteData && siteData.meta && t(siteData.meta.addressLine)) || 'Puistolantori 1, 00760 Helsinki';
    var rows = [
      [copy.lblService, c.serviceTitle + (c.durationMin ? ' (' + c.durationMin + ' min)' : '')],
      c.addons && c.addons.length ? [copy.lblAddons, c.addons.join(', ')] : null,
      [copy.lblSpecialist, c.staffName],
      [copy.lblWhen, c.date + ' · ' + c.time + ' (Helsinki)'],
      [copy.lblPrice, c.price],
      [copy.lblLocation, addr]
    ].filter(Boolean);

    if (dlEl) {
      dlEl.innerHTML = rows.map(function (r) {
        return '<div class="confirm-detail-row"><dt>' + escapeHtml(r[0]) + '</dt><dd class="tabular-nums">' + escapeHtml(r[1]) + '</dd></div>';
      }).join('');
    }

    if (waBtn) {
      var waNum = (siteData && siteData.booking && siteData.booking.whatsappNumber) || '358413191686';
      var waText = (c.bookingRef ? '[' + c.bookingRef + '] ' : '') + c.serviceTitle + ' · ' + c.date + ' ' + c.time + ' · ' + c.staffName + ' (' + c.price + ')';
      waBtn.setAttribute('href', 'https://wa.me/' + encodeURIComponent(waNum) + '?text=' + encodeURIComponent(waText));
    }
  }

  function renderTimmaBookingPane(skipFetch) {
    var bookingPane = document.getElementById('timma-booking-pane');
    if (!bookingPane || !siteData || !siteData.spa) return;

    var embedSlot = document.getElementById('timma-embed-slot');
    var customPicker = document.getElementById('timma-custom-picker');
    var embedUrl = siteData.meta && siteData.meta.timmaEmbedUrl ? String(siteData.meta.timmaEmbedUrl).trim() : '';

    if (embedSlot && customPicker && /^https:\/\/varaa\.timma\.fi\//i.test(embedUrl)) {
      customPicker.hidden = true;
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

    if (lastBookingConfirmation) {
      renderConfirmationCard();
      return;
    }
    if (customPicker) customPicker.hidden = false;
    var confCard = document.getElementById('booking-confirmation-card');
    if (confCard) confCard.hidden = true;

    var categories = Array.isArray(siteData.spa.menuCategories) ? siteData.spa.menuCategories : [];
    if (!categories.length) return;

    var activeCatObj = categories.find(function (c) { return c.id === activeBookingCat; }) || categories[0];
    activeBookingCat = activeCatObj.id;

    var catTabsEl = document.getElementById('booking-cat-tabs');
    if (catTabsEl) {
      catTabsEl.innerHTML = categories.map(function (cat) {
        var pressed = cat.id === activeBookingCat;
        return (
          '<button type="button" class="booking-cat-btn" data-booking-cat="' + escapeHtml(cat.id) + '" aria-pressed="' + String(pressed) + '">' +
            escapeHtml(t(cat.label)) +
          '</button>'
        );
      }).join('');

      catTabsEl.querySelectorAll('[data-booking-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeBookingCat = btn.getAttribute('data-booking-cat');
          selectedBookingItemId = '';
          selectedBookingAddons = [];
          selectedBookingStaffId = 'any';
          renderTimmaBookingPane(false);
        });
      });
    }

    var treatmentSelect = document.getElementById('booking-treatment-select');
    var items = Array.isArray(activeCatObj.items) ? activeCatObj.items : [];
    if (treatmentSelect && items.length) {
      treatmentSelect.innerHTML = items.map(function (item, idx) {
        var itemId = safeItemId(item, activeCatObj.id, idx);
        var durLabel = item.duration ? ' (' + item.duration + ')' : '';
        return '<option value="' + escapeHtml(itemId) + '">' + escapeHtml(t(item.title) + durLabel + ' — ' + item.price) + '</option>';
      }).join('');

      var matchingItem = items.find(function (item, idx) {
        return safeItemId(item, activeCatObj.id, idx) === selectedBookingItemId;
      });
      if (!matchingItem) {
        selectedBookingItemId = safeItemId(items[0], activeCatObj.id, 0);
      }
      treatmentSelect.value = selectedBookingItemId;
    }

    // Optional Add-ons (e.g. Lisäpalvelut on Kädet/kynnet)
    var addonsWrap = document.getElementById('booking-addons-wrap');
    var addonsGrid = document.getElementById('booking-addons-grid');
    var availAddons = Array.isArray(activeCatObj.additionalServices) ? activeCatObj.additionalServices : [];
    if (addonsWrap && addonsGrid) {
      if (availAddons.length) {
        addonsWrap.hidden = false;
        addonsGrid.innerHTML = availAddons.map(function (addon, idx) {
          var checked = selectedBookingAddons.indexOf(idx) !== -1;
          return (
            '<button type="button" class="booking-addon-chip" data-addon-idx="' + idx + '" aria-pressed="' + String(checked) + '">' +
              '<span>' + escapeHtml(t(addon.title)) + '</span>' +
              '<strong class="tabular-nums">' + escapeHtml(addon.price) + '</strong>' +
            '</button>'
          );
        }).join('');

        addonsGrid.querySelectorAll('[data-addon-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var idx = parseInt(btn.getAttribute('data-addon-idx'), 10);
            var pos = selectedBookingAddons.indexOf(idx);
            if (pos === -1) selectedBookingAddons.push(idx);
            else selectedBookingAddons.splice(pos, 1);
            btn.setAttribute('aria-pressed', String(pos === -1));
            updateBookingSummaryAndLinks();
          });
        });
      } else {
        addonsWrap.hidden = true;
        addonsGrid.innerHTML = '';
      }
    }

    // Specialist Selector
    var staffTabsEl = document.getElementById('booking-staff-tabs');
    var eligibleStaff = getBookingEligibleStaff(activeCatObj.id);
    if (selectedBookingStaffId !== 'any' && !eligibleStaff.some(function (s) { return s.id === selectedBookingStaffId; })) {
      selectedBookingStaffId = 'any';
    }
    if (staffTabsEl) {
      var staffBtns = [];
      if (eligibleStaff.length > 1) {
        staffBtns.push(
          '<button type="button" class="booking-cat-btn" data-booking-staff="any" aria-pressed="' + String(selectedBookingStaffId === 'any') + '">' +
            escapeHtml(UI_COPY[currentLang].anySpecialist) +
          '</button>'
        );
      } else if (eligibleStaff.length === 1) {
        selectedBookingStaffId = eligibleStaff[0].id;
      }
      eligibleStaff.forEach(function (member) {
        var pressed = selectedBookingStaffId === member.id;
        staffBtns.push(
          '<button type="button" class="booking-cat-btn" data-booking-staff="' + escapeHtml(member.id) + '" aria-pressed="' + String(pressed) + '">' +
            escapeHtml(member.name) +
          '</button>'
        );
      });
      staffTabsEl.innerHTML = staffBtns.join('');
      staffTabsEl.querySelectorAll('[data-booking-staff]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedBookingStaffId = btn.getAttribute('data-booking-staff');
          renderTimmaBookingPane(false);
        });
      });
    }

    var dateInput = document.getElementById('booking-date-input');
    var now = new Date();
    var todayStr = formatLocalYyyyMmDd(now);
    var maxDays = (siteData.booking && Number(siteData.booking.maxAdvanceDays)) || 60;
    var maxDateStr = formatLocalYyyyMmDd(new Date(now.getTime() + maxDays * 86400000));
    if (!selectedBookingDate || selectedBookingDate < todayStr) {
      var tomorrow = new Date(now.getTime() + 86400000);
      selectedBookingDate = formatLocalYyyyMmDd(tomorrow);
    }
    if (dateInput) {
      dateInput.min = todayStr;
      dateInput.max = maxDateStr;
      dateInput.value = selectedBookingDate;
    }

    var isWeekend = isWeekendDateStr(selectedBookingDate);
    var hoursNote = document.getElementById('booking-hours-note');
    if (hoursNote) {
      hoursNote.textContent = isWeekend ? UI_COPY[currentLang].weekendHoursNote : UI_COPY[currentLang].weekdayHoursNote;
    }

    if (skipFetch) {
      renderBookingSlotButtons();
    } else {
      fetchBookingAvailability();
    }
  }

  function openBookingForTarget(catId, itemId, fallbackService) {
    lastBookingConfirmation = null;
    if (catId) activeBookingCat = normalizeCategoryId(catId);
    if (itemId) selectedBookingItemId = itemId;
    selectedBookingAddons = [];
    selectedBookingStaffId = 'any';
    setPanelMode('booking', true);
    renderTimmaBookingPane(false);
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
    var selectEl = document.getElementById('booking-treatment-select');
    if (selectEl) {
      selectEl.classList.add('is-highlighted');
      window.setTimeout(function () {
        selectEl.classList.remove('is-highlighted');
      }, 1500);
    } else if (fallbackService) {
      prefillAndScrollToForm(fallbackService, '');
    }
  }

  function initTimmaBooking() {
    document.querySelectorAll('#booking-mode-switch .panel-mode-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        setPanelMode(tab.getAttribute('data-panel-mode'), true);
      });
    });

    var treatmentSelect = document.getElementById('booking-treatment-select');
    if (treatmentSelect) {
      treatmentSelect.addEventListener('change', function () {
        selectedBookingItemId = treatmentSelect.value;
        renderTimmaBookingPane(false);
      });
    }

    var dateInput = document.getElementById('booking-date-input');
    if (dateInput) {
      dateInput.addEventListener('change', function () {
        if (dateInput.value) {
          selectedBookingDate = dateInput.value;
          renderTimmaBookingPane(false);
        }
      });
    }

    var bookingForm = document.getElementById('timma-custom-picker');
    var nameIn = document.getElementById('booking-name');
    var phoneIn = document.getElementById('booking-phone');
    var emailIn = document.getElementById('booking-email');
    var notesIn = document.getElementById('booking-notes');
    var botIn = document.getElementById('booking-bot-field');
    var confirmBtn = document.getElementById('booking-confirm-btn');
    var confirmLbl = document.getElementById('booking-confirm-label');
    var submitErr = document.getElementById('booking-submit-error');

    function setBookFieldErr(inputEl, errId, msg) {
      var err = document.getElementById(errId);
      if (inputEl) {
        if (msg) inputEl.setAttribute('aria-invalid', 'true');
        else inputEl.removeAttribute('aria-invalid');
      }
      if (err) {
        err.textContent = msg || '';
        err.classList.toggle('is-visible', Boolean(msg));
      }
    }

    if (nameIn) nameIn.addEventListener('input', function () { setBookFieldErr(nameIn, 'err-booking-name', ''); });
    if (phoneIn) phoneIn.addEventListener('input', function () { setBookFieldErr(phoneIn, 'err-booking-phone', ''); });
    if (emailIn) emailIn.addEventListener('input', function () { setBookFieldErr(emailIn, 'err-booking-email', ''); });

    if (bookingForm) {
      bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!siteData || !siteData.spa || !siteData.spa.menuCategories) return;
        var cat = siteData.spa.menuCategories.find(function (c) { return c.id === activeBookingCat; }) || siteData.spa.menuCategories[0];
        if (!cat || !cat.items || !cat.items.length) return;
        var item = cat.items.find(function (x, idx) { return safeItemId(x, cat.id, idx) === selectedBookingItemId; }) || cat.items[0];
        var copy = UI_COPY[currentLang];

        var ok = true;
        if (!nameIn || nameIn.value.trim().length < 2) {
          setBookFieldErr(nameIn, 'err-booking-name', copy.errName);
          ok = false;
        }
        if (!phoneIn || phoneIn.value.replace(/[^0-9+]/g, '').length < 6) {
          setBookFieldErr(phoneIn, 'err-booking-phone', copy.errPhone);
          ok = false;
        }
        var emailVal = emailIn ? emailIn.value.trim() : '';
        if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          setBookFieldErr(emailIn, 'err-booking-email', copy.errBookingEmail);
          ok = false;
        }
        if (!selectedBookingTime) {
          if (submitErr) {
            submitErr.textContent = copy.errBookingSlot;
            submitErr.classList.add('is-visible');
          }
          ok = false;
        } else if (submitErr) {
          submitErr.textContent = '';
          submitErr.classList.remove('is-visible');
        }
        if (!ok) {
          var firstBad = bookingForm.querySelector('[aria-invalid="true"]');
          if (firstBad) firstBad.focus();
          return;
        }

        if (confirmBtn) confirmBtn.disabled = true;
        if (confirmLbl) confirmLbl.textContent = copy.confirmingBooking;

        var priceTotal = formatBookingPriceTotal(item, cat);
        var durationMin = parseDurationMinClient(item.duration);
        var addonsList = Array.isArray(cat.additionalServices) ? cat.additionalServices : [];
        var addonNames = selectedBookingAddons.map(function (i) { return addonsList[i] ? t(addonsList[i].title) : ''; }).filter(Boolean);
        var staffObj = getBookingEligibleStaff(cat.id).find(function (s) { return s.id === selectedBookingStaffId; });
        var staffNameFallback = staffObj ? staffObj.name : copy.anySpecialist;

        function finishWithConfirmation(conf) {
          lastBookingConfirmation = conf;
          if (confirmBtn) confirmBtn.disabled = false;
          if (confirmLbl) confirmLbl.textContent = copy.confirmBookingBtn;
          renderConfirmationCard();
          var card = document.getElementById('booking-confirmation-card');
          var motion = getMotion();
          if (card && motion && typeof motion.animatePaneSwap === 'function') {
            motion.animatePaneSwap(card);
          }
        }

        function submitViaInquiryFallback() {
          var fallbackRef = 'REQ-' + Date.now().toString(36).slice(-4).toUpperCase();
          var detailNote = 'Direct Web Booking (' + fallbackRef + '): ' + t(item.title) +
            (addonNames.length ? ' + ' + addonNames.join(', ') : '') +
            ' (' + priceTotal + ', ' + durationMin + ' min) · Specialist: ' + staffNameFallback +
            ' · Date & Time: ' + selectedBookingDate + ' ' + selectedBookingTime +
            (emailVal ? ' · Email: ' + emailVal : '') +
            (notesIn && notesIn.value.trim() ? ' · Notes: ' + notesIn.value.trim() : '');

          var confObj = {
            live: false,
            bookingRef: fallbackRef,
            date: selectedBookingDate,
            time: selectedBookingTime,
            durationMin: durationMin,
            serviceTitle: t(item.title),
            addons: addonNames,
            price: priceTotal,
            staffName: staffNameFallback,
            emailSent: false
          };

          if (window.location.protocol === 'file:') {
            window.setTimeout(function () { finishWithConfirmation(confObj); }, 280);
            return;
          }

          var body = new URLSearchParams();
          body.append('form-name', 'aava-inquiry');
          body.append('name', nameIn.value.trim());
          body.append('phone', phoneIn.value.trim());
          body.append('service', cat.serviceOption || 'nails');
          body.append('message', detailNote);

          window.fetch('/api/inquiry', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString()
          })
            .then(function () { finishWithConfirmation(confObj); })
            .catch(function () { finishWithConfirmation(confObj); });
        }

        if (window.location.protocol === 'file:') {
          submitViaInquiryFallback();
          return;
        }

        window.fetch('/api/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lang: currentLang,
            categoryId: cat.id,
            serviceId: safeItemId(item, cat.id, 0),
            addons: selectedBookingAddons,
            staffId: selectedBookingStaffId || 'any',
            date: selectedBookingDate,
            time: selectedBookingTime,
            name: nameIn.value.trim(),
            phone: phoneIn.value.trim(),
            email: emailVal,
            notes: notesIn ? notesIn.value.trim() : '',
            botField: botIn ? botIn.value : ''
          })
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              return { ok: res.ok, status: res.status, data: data };
            });
          })
          .then(function (result) {
            if (result.ok && result.data && result.data.ok) {
              finishWithConfirmation(result.data);
              return;
            }
            if (result.status === 404 || (result.status === 503 && result.data && result.data.fallbackToForm)) {
              submitViaInquiryFallback();
              return;
            }
            if (result.status === 409) {
              fetchBookingAvailability();
            }
            if (confirmBtn) confirmBtn.disabled = false;
            if (confirmLbl) confirmLbl.textContent = copy.confirmBookingBtn;
            if (submitErr) {
              submitErr.textContent = (result.data && result.data.error) || copy.submitError;
              submitErr.classList.add('is-visible');
            }
          })
          .catch(function () {
            submitViaInquiryFallback();
          });
      });
    }

    var dlIcsBtn = document.getElementById('confirm-download-ics');
    if (dlIcsBtn) {
      dlIcsBtn.addEventListener('click', function () {
        if (!lastBookingConfirmation) return;
        var icsText = buildClientIcs(lastBookingConfirmation);
        var blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = (lastBookingConfirmation.bookingRef || 'aava-booking') + '.ics';
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    }

    var newBookBtn = document.getElementById('confirm-new-booking');
    if (newBookBtn) {
      newBookBtn.addEventListener('click', function () {
        lastBookingConfirmation = null;
        if (notesIn) notesIn.value = '';
        renderTimmaBookingPane(false);
      });
    }
  }

  function prefillAndScrollToForm(serviceValue, noteText) {
    setPanelMode('inquiry', true);
    var selectEl = document.getElementById('inquiry-service');
    var messageEl = document.getElementById('inquiry-message');
    var visitEl = document.getElementById('visit');
    if (selectEl && serviceValue) {
      selectEl.value = serviceValue;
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
    window.setTimeout(function () {
      if (messageEl) messageEl.focus();
    }, 360);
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
        var msg = UI_COPY[currentLang].giftCardMessage(
          bOpt ? bOpt.textContent : '',
          tOpt ? tOpt.textContent : '',
          sum
        );
        prefillAndScrollToForm('giftcard', msg);
      });
    }

    var customBtn = document.getElementById('custom-bouquet-btn');
    if (customBtn) {
      customBtn.addEventListener('click', function (e) {
        e.preventDefault();
        prefillAndScrollToForm('bouquet', UI_COPY[currentLang].customBouquetPrefill);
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
      grid.querySelectorAll('.flower-card').forEach(function (card) {
        var cats = (card.dataset.category || '').split(' ');
        var match = activeFlowerCategory === 'all' || cats.indexOf(activeFlowerCategory) !== -1;
        card.classList.toggle('is-hidden', !match);
        if (match) visible += 1;
      });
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
    renderFolioTabs();
    renderOpeningSpaLedger();
    renderGiftBuilderOptions();
    renderFlowerCatalog();
    renderSpaLookbookTeaser();
    renderNailLookbookGallery();
    renderDetailedSpaLedger();
    renderTimmaBookingPane();
    renderMetaAndHours();
    renderCampaignHeroBanner();
    renderCampaignPopup();
    updateLiveHours();
    updateThemeLabel();
    notifyRendered();
  }

  function applyLanguage(lang) {
    currentLang = lang === 'fi' ? 'fi' : 'en';
    document.documentElement.lang = currentLang;
    var isNailsPage = document.body && document.body.getAttribute('data-page') === 'nails';
    document.title = isNailsPage ? UI_COPY[currentLang].nailsPageTitle : UI_COPY[currentLang].pageTitle;

    try {
      localStorage.setItem(STORAGE_LANG, currentLang);
    } catch (_) {}

    document.querySelectorAll('[data-en]').forEach(function (el) {
      var val = el.getAttribute('data-' + currentLang);
      if (val !== null) el.textContent = val;
    });

    document.querySelectorAll('[data-placeholder-en]').forEach(function (el) {
      var ph = el.getAttribute('data-placeholder-' + currentLang);
      if (ph !== null) el.setAttribute('placeholder', ph);
    });

    var btnEn = document.getElementById('btn-en');
    var btnFi = document.getElementById('btn-fi');
    if (btnEn && btnFi) {
      btnEn.setAttribute('aria-pressed', String(currentLang === 'en'));
      btnFi.setAttribute('aria-pressed', String(currentLang === 'fi'));
    }

    renderAllSections();
  }

  window.toggleLang = applyLanguage;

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
      }) || { open: '09:30', close: '18:00', time: '09:30 - 18:00' };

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
  function updateThemeLabel() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var isLight = document.documentElement.getAttribute('data-theme') === 'light';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', isLight ? UI_COPY[currentLang].themeDark : UI_COPY[currentLang].themeLight);
  }

  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isLight = document.documentElement.getAttribute('data-theme') === 'light';
      var next = isLight ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem(STORAGE_THEME, next);
      } catch (_) {}
      updateThemeLabel();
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
      var savedLang = 'en';
      try {
        var params = new URLSearchParams(window.location.search);
        var urlLang = params.get('lang');
        savedLang = (urlLang === 'fi' || urlLang === 'en') ? urlLang : (localStorage.getItem(STORAGE_LANG) || 'en');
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
      if (btnEn) btnEn.addEventListener('click', function () { applyLanguage('en'); });
      if (btnFi) btnFi.addEventListener('click', function () { applyLanguage('fi'); });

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

      // Handle cross-page deep links from nails.html (?bookCat=..., ?service=..., ?note=..., ?pair=...)
      try {
        var qsPrefill = new URLSearchParams(window.location.search);
        var pairParam = qsPrefill.get('pair');
        var bookCatParam = qsPrefill.get('bookCat');
        var bookItemParam = qsPrefill.get('bookItem');
        var svcParam = qsPrefill.get('service');
        var noteParam = qsPrefill.get('note');
        if (pairParam && document.getElementById('gift-treatment')) {
          pairTreatmentInPocket(pairParam, false);
        }
        if (bookCatParam && document.getElementById('timma-booking-pane')) {
          openBookingForTarget(bookCatParam, bookItemParam || '', svcParam || 'nails');
        } else if ((svcParam || noteParam) && document.getElementById('inquiry-form')) {
          prefillAndScrollToForm(svcParam || 'nails', noteParam || '');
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
        editorCss.href = './assets/editor.css';
        document.head.appendChild(editorCss);

        var editorScript = document.createElement('script');
        editorScript.src = './assets/editor.js';
        editorScript.defer = true;
        document.body.appendChild(editorScript);
      }
    });
  });
})();
