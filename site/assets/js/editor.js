/* Aava Floristi & Spa - On-Page Owner Visual Editor
 * Lets the boutique owner click directly on prices, titles, descriptions, hours,
 * photos, and the seasonal Campaign Pop-up right on the live website and publish
 * securely via Cloudflare Workers (/api/auth and /api/publish).
 */

(function () {
  'use strict';

  var STUDIO = window.__AAVA_STUDIO__;
  if (!STUDIO) return;

  var isLocalPreview = false;
  var isAuthenticated = false;
  var originalSnapshot = null;
  var dirtyFiles = {}; // { 'data/shop.json': true, ... }
  var pendingImages = {}; // { '/assets/images/foo.jpg': { filename, dataUrl } }
  var hiddenFileInput = null;
  var activePhotoTarget = null;
  var dockEl = null;
  var toastTimer = null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj || {}));
  }

  function showToast(msg, isError) {
    var old = document.getElementById('aava-editor-toast');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'aava-editor-toast';
    el.className = 'aava-toast' + (isError ? ' is-error' : '');
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      if (el.parentNode) el.remove();
    }, 4500);
  }

  function markDirty(filePath) {
    dirtyFiles[filePath] = true;
    updateDockUI();
  }

  function hasUnsavedChanges() {
    return Object.keys(dirtyFiles).length > 0 || Object.keys(pendingImages).length > 0;
  }

  // Unsaved edits travel between Home and Nails & Spa as a draft in this browser tab,
  // so the owner can edit both pages and publish once. Cleared on publish, discard and exit.
  var DRAFT_KEY = 'aava-edit-draft';
  var skipUnloadWarning = false;

  function saveDraft() {
    try {
      if (!hasUnsavedChanges()) {
        sessionStorage.removeItem(DRAFT_KEY);
        return true;
      }
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({
        data: STUDIO.getData(),
        original: originalSnapshot,
        dirtyFiles: dirtyFiles,
        pendingImages: pendingImages
      }));
      return true;
    } catch (_) {
      return false; // storage full (many new photos) or blocked
    }
  }

  function clearDraft() {
    try { sessionStorage.removeItem(DRAFT_KEY); } catch (_) {}
  }

  function restoreDraft() {
    var draft = null;
    try { draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) {}
    if (!draft || !draft.data || !draft.original) return false;
    originalSnapshot = draft.original;
    dirtyFiles = draft.dirtyFiles || {};
    pendingImages = draft.pendingImages || {};
    STUDIO.setData(draft.data);
    return hasUnsavedChanges();
  }

  function goToPage(url) {
    if (!saveDraft()) {
      showToast('Too many new photos to carry over. Press Save & Publish first, then switch page.', true);
      return;
    }
    skipUnloadWarning = true;
    window.location.href = url + '?lang=' + encodeURIComponent(getLang());
  }

  function getLang() {
    return STUDIO.getLang();
  }

  function setLocalized(parentObj, key, text) {
    var lang = getLang();
    if (!parentObj[key] || typeof parentObj[key] !== 'object') {
      var prev = typeof parentObj[key] === 'string' ? parentObj[key] : '';
      parentObj[key] = { en: prev, fi: prev, vi: prev };
    }
    parentObj[key][lang] = text;
  }

  /* ------------------------------------------------------------------------
   * 1. Client-Side Image Resizer & Compressor (Turns 10MB Phone Photos -> ~180KB)
   * ------------------------------------------------------------------------ */
  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
        reject(new Error('Please choose a JPG, PNG, or WebP photo.'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read selected photo.')); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('Selected file is not a valid image.')); };
        img.onload = function () {
          var maxDim = 1400;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FAF8F3';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          var dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          var slug = (file.name || 'photo')
            .replace(/\.[^.]+$/, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 28) || 'studio';
          var stamp = Date.now().toString(36).slice(-5);
          var filename = 'upload-' + slug + '-' + stamp + '.jpg';
          resolve({
            filename: filename,
            publicPath: '/assets/images/uploads/' + filename,
            dataUrl: dataUrl
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function ensureHiddenFileInput() {
    if (hiddenFileInput) return hiddenFileInput;
    hiddenFileInput = document.createElement('input');
    hiddenFileInput.type = 'file';
    hiddenFileInput.accept = 'image/jpeg,image/png,image/webp';
    hiddenFileInput.style.display = 'none';
    document.body.appendChild(hiddenFileInput);

    hiddenFileInput.addEventListener('change', function () {
      var file = hiddenFileInput.files && hiddenFileInput.files[0];
      hiddenFileInput.value = '';
      if (!file || !activePhotoTarget) return;

      var target = activePhotoTarget;
      activePhotoTarget = null;

      showToast('Optimizing photo...');
      compressImageFile(file)
        .then(function (result) {
          pendingImages[result.publicPath] = {
            filename: result.filename,
            dataUrl: result.dataUrl
          };
          target.onApply(result.publicPath);
          markDirty(target.filePath);
          STUDIO.rerender();
          showToast('Photo updated on page. Click Save & Publish when ready.');
        })
        .catch(function (err) {
          showToast(err.message || 'Could not process image.', true);
        });
    });
    return hiddenFileInput;
  }

  function applyPendingImagePreviews() {
    var data = STUDIO.getData();
    if (!data) return;

    function maybePreview(imgEl, rawPath) {
      if (!imgEl || !rawPath) return;
      var pending = pendingImages[rawPath];
      if (pending && pending.dataUrl) {
        imgEl.src = pending.dataUrl;
      }
    }

    var activeTabIdx = STUDIO.getActiveFolioTabIndex();
    if (data.folioTabs && data.folioTabs[activeTabIdx]) {
      maybePreview(document.getElementById('folio-flower-photo'), data.folioTabs[activeTabIdx].image);
    }
    if (data.spa) {
      maybePreview(document.getElementById('spa-hero-photo'), data.spa.heroImage);
      maybePreview(document.getElementById('spa-room-photo'), data.spa.roomImage);
      maybePreview(document.getElementById('lookbook-studio-photo'), data.spa.studioImage);
      if (Array.isArray(data.spa.gallery)) {
        document.querySelectorAll('#nail-gallery-grid .nail-plate[data-nail-index]').forEach(function (card) {
          var idx = parseInt(card.getAttribute('data-nail-index'), 10);
          if (data.spa.gallery[idx]) {
            maybePreview(card.querySelector('img'), data.spa.gallery[idx].image);
          }
        });
        document.querySelectorAll('#spa-lookbook-teaser img').forEach(function (imgEl, i) {
          if (data.spa.gallery[i]) {
            maybePreview(imgEl, data.spa.gallery[i].image);
          }
        });
      }
    }
    if (data.story) {
      maybePreview(document.getElementById('story-photo'), data.story.image);
    }
    if (data.flowers) {
      document.querySelectorAll('#flower-grid .flower-card[data-flower-index]').forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-flower-index'), 10);
        if (data.flowers[idx]) {
          maybePreview(card.querySelector('img'), data.flowers[idx].image);
        }
      });
    }
    if (data.food && Array.isArray(data.food.photos)) {
      document.querySelectorAll('#food-photo-gallery .food-photo-card[data-food-photo-index]').forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-food-photo-index'), 10);
        if (data.food.photos[idx]) {
          maybePreview(card.querySelector('img'), data.food.photos[idx].image);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 2. Inline Text Binding & Photo Button Helpers
   * ------------------------------------------------------------------------ */
  function makeEditable(el, options) {
    if (!el || el.getAttribute('data-aava-bound') === '1') return;
    el.setAttribute('data-aava-bound', '1');
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'true');
    el.classList.add('aava-editable');
    el.title = options.hint || 'Click to edit';

    el.addEventListener('click', function (e) {
      e.stopPropagation();
      if (el.closest('a') || el.closest('label')) e.preventDefault();
    });

    el.addEventListener('paste', function (e) {
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData('text/plain');
      if (options.singleLine !== false) {
        text = text.replace(/\s+/g, ' ');
      }
      document.execCommand('insertText', false, text);
    });

    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && options.singleLine !== false) {
        e.preventDefault();
        el.blur();
      }
      if (e.key === 'Escape') {
        el.blur();
      }
    });

    el.addEventListener('blur', function () {
      var val = el.textContent.replace(/\s+/g, ' ').trim();
      var current = String(options.getValue() || '').trim();
      if (val !== current) {
        options.setValue(val);
        markDirty(options.filePath);
        if (options.rerenderAfter) {
          STUDIO.rerender();
        }
      }
    });
  }

  function bindPromptEdit(el, host, options) {
    if (!el || !host || el.getAttribute('data-aava-bound') === '1') return;
    el.setAttribute('data-aava-bound', '1');
    host.classList.add('aava-editable');
    host.title = 'Double-click to edit this text';
    host.addEventListener('dblclick', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var current = String(options.getValue() || '');
      var next = window.prompt('Edit text (' + getLang().toUpperCase() + '):', current);
      if (next === null) return;
      next = next.replace(/\s+/g, ' ').trim();
      if (!next || next === current) return;
      options.setValue(next);
      markDirty(options.filePath);
      STUDIO.rerender();
    });
  }

  function attachPhotoButton(containerEl, label, filePath, onApply) {
    if (!containerEl) return;
    containerEl.classList.add('aava-photo-host');
    var existing = containerEl.querySelector(':scope > .aava-photo-btn');
    if (existing) existing.remove();

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'aava-photo-btn';
    btn.textContent = label || 'Change Photo';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      activePhotoTarget = { filePath: filePath, onApply: onApply };
      ensureHiddenFileInput().click();
    });
    containerEl.appendChild(btn);
  }

  /* ------------------------------------------------------------------------
   * 3. Decorate Live Page Elements for Direct Click-to-Edit
   * ------------------------------------------------------------------------ */
  function bindEditablePage() {
    if (!isAuthenticated) return;
    var data = STUDIO.getData();
    if (!data) return;

    // 1. Opening Folio Left Page: Tab buttons, ledger rows, and active photo
    document.querySelectorAll('#folio-tabs .folio-tab-btn[data-tab-index]').forEach(function (btn) {
      var idx = parseInt(btn.getAttribute('data-tab-index'), 10);
      var tab = data.folioTabs && data.folioTabs[idx];
      if (!tab) return;
      // Double-click tab label to rename; single-click switches tabs normally
      btn.title = 'Click to switch tab · Double-click to rename';
      btn.ondblclick = function (e) {
        e.stopPropagation();
        var lang = getLang();
        var current = (tab.label && tab.label[lang]) || '';
        var next = window.prompt('Rename tab (' + lang.toUpperCase() + '):', current);
        if (next !== null && next.trim() && next.trim() !== current) {
          setLocalized(tab, 'label', next.trim());
          markDirty('data/flowers.json');
          STUDIO.rerender();
        }
      };
    });

    document.querySelectorAll('#folio-flower-ledger .folio-ledger-item[data-tab-index]').forEach(function (li) {
      var idx = parseInt(li.getAttribute('data-tab-index'), 10);
      var tab = data.folioTabs && data.folioTabs[idx];
      if (!tab) return;
      makeEditable(li.querySelector('.folio-ledger-name'), {
        filePath: 'data/flowers.json',
        getValue: function () { return tab.ledgerTitle && tab.ledgerTitle[getLang()]; },
        setValue: function (v) { setLocalized(tab, 'ledgerTitle', v); }
      });
      makeEditable(li.querySelector('.folio-ledger-price, .folio-ledger-sub'), {
        filePath: 'data/flowers.json',
        getValue: function () { return tab.ledgerDetail && tab.ledgerDetail[getLang()]; },
        setValue: function (v) { setLocalized(tab, 'ledgerDetail', v); }
      });
    });

    var flowerPhoto = document.getElementById('folio-flower-photo');
    if (flowerPhoto && data.folioTabs && data.folioTabs.length) {
      var activeIdx = STUDIO.getActiveFolioTabIndex();
      var activeTab = data.folioTabs[activeIdx];
      if (activeTab) {
        attachPhotoButton(flowerPhoto.parentElement, 'Change Tab Photo', 'data/flowers.json', function (newPath) {
          activeTab.image = newPath;
        });
      }
    }

    // 2. Opening Hero Spa Inset Photo + Bottom Hero Price Strip
    var spaHero = document.getElementById('spa-hero-photo');
    if (spaHero && data.spa) {
      attachPhotoButton(spaHero.parentElement, 'Change Spa Photo', 'data/spa.json', function (newPath) {
        data.spa.heroImage = newPath;
      });
    }

    document.querySelectorAll('#hero-price-list .hero-price-item[data-flower-index]').forEach(function (li) {
      var idx = parseInt(li.getAttribute('data-flower-index'), 10);
      var item = data.flowers && data.flowers[idx];
      if (!item) return;
      makeEditable(li.querySelector('.hero-strip-name'), {
        filePath: 'data/flowers.json',
        getValue: function () { return item.title && item.title[getLang()]; },
        setValue: function (v) { setLocalized(item, 'title', v); },
        rerenderAfter: true
      });
      makeEditable(li.querySelector('.hero-price-val'), {
        filePath: 'data/flowers.json',
        getValue: function () { return item.price && item.price[getLang()]; },
        setValue: function (v) { setLocalized(item, 'price', v); },
        rerenderAfter: true
      });
    });

    document.querySelectorAll('#folio-spa-ledger .folio-ledger-item[data-spa-index]').forEach(function (li) {
      var idx = parseInt(li.getAttribute('data-spa-index'), 10);
      var tr = data.spa && data.spa.treatments && data.spa.treatments[idx];
      if (!tr) return;
      makeEditable(li.querySelector('.folio-ledger-name'), {
        filePath: 'data/spa.json',
        getValue: function () { return tr.shortTitle && tr.shortTitle[getLang()]; },
        setValue: function (v) { setLocalized(tr, 'shortTitle', v); }
      });
      makeEditable(li.querySelector('.folio-ledger-price'), {
        filePath: 'data/spa.json',
        getValue: function () { return tr.price; },
        setValue: function (v) { tr.price = v; },
        rerenderAfter: true
      });
    });

    // 3. 2-in-1 Gift Card Pocket: "Edit Gift Card Options" button
    var pocketInner = document.querySelector('#gift-pocket .gift-pocket-inner');
    if (pocketInner && !pocketInner.querySelector('.aava-pocket-edit-wrap')) {
      var wrap = document.createElement('div');
      wrap.className = 'aava-pocket-edit-wrap';
      var editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'aava-mini-btn';
      editBtn.textContent = 'Edit Bouquet & Spa Dropdown Prices';
      editBtn.addEventListener('click', openGiftOptionsModal);
      wrap.appendChild(editBtn);
      pocketInner.appendChild(wrap);
    }

    // 4. Flower & Plant Showcase Cards
    document.querySelectorAll('#flower-grid .flower-card[data-flower-index]').forEach(function (card) {
      var idx = parseInt(card.getAttribute('data-flower-index'), 10);
      var item = data.flowers && data.flowers[idx];
      if (!item) return;

      attachPhotoButton(card.querySelector('.catalog-media'), 'Change Photo', 'data/flowers.json', function (newPath) {
        item.image = newPath;
      });

      makeEditable(card.querySelector('.catalog-title'), {
        filePath: 'data/flowers.json',
        getValue: function () { return item.title && item.title[getLang()]; },
        setValue: function (v) { setLocalized(item, 'title', v); }
      });
      makeEditable(card.querySelector('.catalog-price'), {
        filePath: 'data/flowers.json',
        getValue: function () { return item.price && item.price[getLang()]; },
        setValue: function (v) { setLocalized(item, 'price', v); }
      });
      makeEditable(card.querySelector('.catalog-desc'), {
        filePath: 'data/flowers.json',
        singleLine: false,
        getValue: function () { return item.description && item.description[getLang()]; },
        setValue: function (v) { setLocalized(item, 'description', v); }
      });
      var noteSpan = card.querySelector('.catalog-note span');
      makeEditable(noteSpan, {
        filePath: 'data/flowers.json',
        getValue: function () { return item.note && item.note[getLang()]; },
        setValue: function (v) { setLocalized(item, 'note', v); }
      });

      // Card category & delete bar
      if (!card.querySelector('.aava-card-bar')) {
        var bar = document.createElement('div');
        bar.className = 'aava-card-bar';

        var left = document.createElement('div');
        left.className = 'aava-card-cats';
        var label = document.createElement('span');
        label.textContent = 'Category:';
        var sel = document.createElement('select');
        sel.className = 'aava-mini-select';
        [
          ['bouquets', 'Roses & Tulips'],
          ['plants', 'Ficus & Houseplants'],
          ['gifts', 'Gifts & Vases']
        ].forEach(function (opt) {
          var o = document.createElement('option');
          o.value = opt[0];
          o.textContent = opt[1];
          sel.appendChild(o);
        });
        sel.value = (item.categories && item.categories[0]) || 'bouquets';
        sel.addEventListener('change', function () {
          item.categories = [sel.value];
          markDirty('data/flowers.json');
          STUDIO.rerender();
        });
        left.appendChild(label);
        left.appendChild(sel);

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'aava-mini-btn aava-mini-btn-danger';
        delBtn.textContent = 'Remove';
        delBtn.addEventListener('click', function () {
          if (data.flowers.length <= 1) {
            showToast('Keep at least one flower card in the showcase.', true);
            return;
          }
          if (!window.confirm('Remove "' + ((item.title && item.title[getLang()]) || 'this card') + '"?')) return;
          data.flowers.splice(idx, 1);
          markDirty('data/flowers.json');
          STUDIO.rerender();
        });

        bar.appendChild(left);
        bar.appendChild(delBtn);
        card.insertBefore(bar, card.firstChild);
      }
    });

    // "+ Add Flower or Plant Card" button below grid
    var flowerGrid = document.getElementById('flower-grid');
    if (flowerGrid && !document.getElementById('aava-add-flower-wrap')) {
      var addWrap = document.createElement('div');
      addWrap.id = 'aava-add-flower-wrap';
      addWrap.className = 'aava-add-row';
      var addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'aava-add-btn';
      addBtn.textContent = '+ Add Flower or Plant Card';
      addBtn.addEventListener('click', function () {
        data.flowers.push({
          id: 'item-' + Date.now().toString(36).slice(-4),
          categories: ['bouquets'],
          image: '/assets/images/flowers/roses-bouquet.jpg',
          imageAlt: { en: 'Seasonal bouquet', fi: 'Kausikimppu', vi: 'Bó hoa theo mùa' },
          title: { en: 'New Seasonal Bouquet', fi: 'Uusi kausikimppu', vi: 'Bó hoa mới theo mùa' },
          price: { en: '35€', fi: '35€', vi: '35€' },
          description: {
            en: 'Click here to describe this bouquet or plant.',
            fi: 'Klikkaa tähän muokataksesi kimpun kuvausta.',
            vi: 'Nhấp vào đây để nhập mô tả cho bó hoa hoặc cây xanh.'
          },
          note: { en: 'Available in store', fi: 'Saatavilla myymälässä', vi: 'Có sẵn tại cửa hàng' }
        });
        markDirty('data/flowers.json');
        STUDIO.rerender();
        showToast('New flower card added. Click its text or photo to customize.');
      });
      addWrap.appendChild(addBtn);
      flowerGrid.parentNode.insertBefore(addWrap, flowerGrid.nextSibling);
    }

    // 5. Nails, Spa & Kahvi Section
    var spaRoom = document.getElementById('spa-room-photo');
    if (spaRoom && data.spa) {
      attachPhotoButton(spaRoom.parentElement, 'Change Room Photo', 'data/spa.json', function (newPath) {
        data.spa.roomImage = newPath;
      });
    }

    document.querySelectorAll('#spa-detail-list .spa-detail-row[data-spa-index]').forEach(function (row) {
      var idx = parseInt(row.getAttribute('data-spa-index'), 10);
      var tr = data.spa && data.spa.treatments && data.spa.treatments[idx];
      if (!tr) return;

      makeEditable(row.querySelector('h4'), {
        filePath: 'data/spa.json',
        getValue: function () { return tr.title && tr.title[getLang()]; },
        setValue: function (v) { setLocalized(tr, 'title', v); }
      });
      makeEditable(row.querySelector('p'), {
        filePath: 'data/spa.json',
        singleLine: false,
        getValue: function () { return tr.description && tr.description[getLang()]; },
        setValue: function (v) { setLocalized(tr, 'description', v); }
      });
      makeEditable(row.querySelector('.spa-detail-price'), {
        filePath: 'data/spa.json',
        getValue: function () { return tr.price; },
        setValue: function (v) { tr.price = v; },
        rerenderAfter: true
      });

      var actions = row.querySelector('.spa-detail-actions');
      if (actions && !actions.querySelector('.aava-mini-btn-danger')) {
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'aava-mini-btn aava-mini-btn-danger';
        del.textContent = 'Remove';
        del.addEventListener('click', function () {
          if (data.spa.treatments.length <= 1) {
            showToast('Keep at least one treatment in the menu.', true);
            return;
          }
          if (!window.confirm('Remove "' + ((tr.title && tr.title[getLang()]) || 'this treatment') + '"?')) return;
          data.spa.treatments.splice(idx, 1);
          markDirty('data/spa.json');
          STUDIO.rerender();
        });
        actions.appendChild(del);
      }
    });

    var spaList = document.getElementById('spa-detail-list');
    var activeMenuTab = typeof STUDIO.getActiveSpaMenuTab === 'function' ? STUDIO.getActiveSpaMenuTab() : 'overview';

    document.querySelectorAll('#spa-detail-list .spa-detail-row[data-menu-cat][data-menu-index]').forEach(function (row) {
      var catId = row.getAttribute('data-menu-cat');
      var mIdx = parseInt(row.getAttribute('data-menu-index'), 10);
      var catObj = data.spa && Array.isArray(data.spa.menuCategories)
        ? data.spa.menuCategories.find(function (c) { return c.id === catId; })
        : null;
      var item = catObj && catObj.items && catObj.items[mIdx];
      if (!item) return;

      makeEditable(row.querySelector('h4'), {
        filePath: 'data/spa.json',
        getValue: function () { return item.title && item.title[getLang()]; },
        setValue: function (v) { setLocalized(item, 'title', v); }
      });
      makeEditable(row.querySelector('.spa-detail-duration'), {
        filePath: 'data/spa.json',
        getValue: function () { return item.duration || ''; },
        setValue: function (v) { item.duration = v; }
      });
      makeEditable(row.querySelector('p'), {
        filePath: 'data/spa.json',
        singleLine: false,
        getValue: function () { return item.description && item.description[getLang()]; },
        setValue: function (v) { setLocalized(item, 'description', v); }
      });
      makeEditable(row.querySelector('.spa-detail-price'), {
        filePath: 'data/spa.json',
        getValue: function () { return item.price; },
        setValue: function (v) { item.price = v; },
        rerenderAfter: true
      });
    });

    if (spaList && activeMenuTab === 'overview' && !document.getElementById('aava-add-spa-wrap')) {
      var addSpaWrap = document.createElement('div');
      addSpaWrap.id = 'aava-add-spa-wrap';
      addSpaWrap.className = 'aava-add-row';
      var addSpaBtn = document.createElement('button');
      addSpaBtn.type = 'button';
      addSpaBtn.className = 'aava-add-btn';
      addSpaBtn.textContent = '+ Add Spa Treatment';
      addSpaBtn.addEventListener('click', function () {
        data.spa.treatments.push({
          id: 'spa-' + Date.now().toString(36).slice(-4),
          serviceOption: 'nails',
          title: { en: 'New Treatment', fi: 'Uusi hoito' },
          shortTitle: { en: 'New Treatment', fi: 'Uusi hoito' },
          description: {
            en: 'Click here to describe this treatment.',
            fi: 'Klikkaa tähän muokataksesi hoidon kuvausta.'
          },
          price: '50€'
        });
        markDirty('data/spa.json');
        STUDIO.rerender();
        showToast('New treatment added. Click its name or price to customize.');
      });
      addSpaWrap.appendChild(addSpaBtn);
      spaList.parentNode.insertBefore(addSpaWrap, spaList.nextSibling);
    }
    var existingAddSpaWrap = document.getElementById('aava-add-spa-wrap');
    if (existingAddSpaWrap) {
      existingAddSpaWrap.style.display = activeMenuTab === 'overview' ? '' : 'none';
    }

    // 5B. Dedicated nails.html Lookbook Hero & Gallery Cards
    var lookbookHero = document.getElementById('lookbook-studio-photo');
    if (lookbookHero && data.spa) {
      attachPhotoButton(lookbookHero.parentElement, 'Change Studio Photo', 'data/spa.json', function (newPath) {
        data.spa.studioImage = newPath;
      });
    }

    document.querySelectorAll('#nail-gallery-grid .nail-plate[data-nail-index]').forEach(function (card) {
      var idx = parseInt(card.getAttribute('data-nail-index'), 10);
      var item = data.spa && Array.isArray(data.spa.gallery) && data.spa.gallery[idx];
      if (!item) return;

      attachPhotoButton(card.querySelector('.nail-plate-media'), 'Change Photo', 'data/spa.json', function (newPath) {
        item.image = newPath;
      });

      makeEditable(card.querySelector('.nail-plate-title'), {
        filePath: 'data/spa.json',
        getValue: function () { return item.title && item.title[getLang()]; },
        setValue: function (v) { setLocalized(item, 'title', v); }
      });
      makeEditable(card.querySelector('.nail-plate-caption'), {
        filePath: 'data/spa.json',
        singleLine: false,
        getValue: function () { return item.caption && item.caption[getLang()]; },
        setValue: function (v) { setLocalized(item, 'caption', v); }
      });
      makeEditable(card.querySelector('.nail-plate-price'), {
        filePath: 'data/spa.json',
        getValue: function () { return item.price; },
        setValue: function (v) { item.price = v; }
      });

      if (!card.querySelector('.aava-card-bar')) {
        var nBar = document.createElement('div');
        nBar.className = 'aava-card-bar';

        var nLeft = document.createElement('div');
        nLeft.className = 'aava-card-cats';
        var nLbl = document.createElement('span');
        nLbl.textContent = 'Style:';
        var nSel = document.createElement('select');
        nSel.className = 'aava-mini-select';
        [
          ['gel-nails', 'Gel Nails'],
          ['manicure', 'Gel Manicure'],
          ['pedicure-spa', 'Pedicure & Spa']
        ].forEach(function (opt) {
          var o = document.createElement('option');
          o.value = opt[0];
          o.textContent = opt[1];
          nSel.appendChild(o);
        });
        nSel.value = item.category || 'manicure';
        nSel.addEventListener('change', function () {
          item.category = nSel.value;
          markDirty('data/spa.json');
          STUDIO.rerender();
        });
        nLeft.appendChild(nLbl);
        nLeft.appendChild(nSel);

        var nDel = document.createElement('button');
        nDel.type = 'button';
        nDel.className = 'aava-mini-btn aava-mini-btn-danger';
        nDel.textContent = 'Remove';
        nDel.addEventListener('click', function () {
          if (data.spa.gallery.length <= 1) {
            showToast('Keep at least one photo in the Nail Lookbook.', true);
            return;
          }
          if (!window.confirm('Remove "' + ((item.title && item.title[getLang()]) || 'this look') + '"?')) return;
          data.spa.gallery.splice(idx, 1);
          markDirty('data/spa.json');
          STUDIO.rerender();
        });

        nBar.appendChild(nLeft);
        nBar.appendChild(nDel);
        card.insertBefore(nBar, card.firstChild);
      }
    });

    var nailGrid = document.getElementById('nail-gallery-grid');
    if (nailGrid && data.spa && Array.isArray(data.spa.gallery) && !document.getElementById('aava-add-nail-wrap')) {
      var addNailWrap = document.createElement('div');
      addNailWrap.id = 'aava-add-nail-wrap';
      addNailWrap.className = 'aava-add-row';
      var addNailBtn = document.createElement('button');
      addNailBtn.type = 'button';
      addNailBtn.className = 'aava-add-btn';
      addNailBtn.textContent = '+ Add Nail Lookbook Photo';
      addNailBtn.addEventListener('click', function () {
        data.spa.gallery.push({
          id: 'look-' + Date.now().toString(36).slice(-4),
          category: 'manicure',
          serviceOption: 'nails',
          image: '/assets/images/nails/nail-sheer-rose.jpg',
          imageAlt: { en: 'Studio manicure look', fi: 'Studion kynsityyli', vi: 'Mẫu nail tại studio' },
          title: { en: 'New Nail Style', fi: 'Uusi kynsityyli', vi: 'Mẫu nail mới' },
          caption: {
            en: 'Click here to describe this manicure or spa look.',
            fi: 'Klikkaa tähän muokataksesi tyylin kuvausta.',
            vi: 'Nhấp vào đây để mô tả mẫu nail hoặc dịch vụ spa này.'
          },
          price: '45€ - 55€'
        });
        markDirty('data/spa.json');
        STUDIO.rerender();
        showToast('New lookbook card added. Click Change Photo to upload your photo.');
      });
      addNailWrap.appendChild(addNailBtn);
      nailGrid.parentNode.insertBefore(addNailWrap, nailGrid.nextSibling);
    }

    // 5b. Vietnamese Takeaway & Matcha Menu + Photos
    if (data.food && Array.isArray(data.food.items)) {
      document.querySelectorAll('#food-menu-list .food-menu-row[data-food-index]').forEach(function (row) {
        var idx = parseInt(row.getAttribute('data-food-index'), 10);
        var item = data.food.items[idx];
        if (!item) return;
        makeEditable(row.querySelector('.food-item-title'), {
          filePath: 'data/food.json',
          getValue: function () { return item.title && item.title[getLang()]; },
          setValue: function (v) { setLocalized(item, 'title', v); },
          rerenderAfter: true
        });
        makeEditable(row.querySelector('.food-item-desc'), {
          filePath: 'data/food.json',
          getValue: function () { return item.description && item.description[getLang()]; },
          setValue: function (v) { setLocalized(item, 'description', v); }
        });
        var optEl = row.querySelector('.food-item-options');
        if (optEl) {
          makeEditable(optEl, {
            filePath: 'data/food.json',
            getValue: function () { return item.options && item.options[getLang()]; },
            setValue: function (v) { setLocalized(item, 'options', v); }
          });
        }
        var priceEl = row.querySelector('.food-item-price');
        if (priceEl) {
          makeEditable(priceEl, {
            filePath: 'data/food.json',
            getValue: function () { return typeof item.price === 'object' ? (item.price[getLang()] || '') : (item.price || ''); },
            setValue: function (v) { item.price = v; }
          });
        }
      });
    }
    if (data.food && Array.isArray(data.food.photos)) {
      document.querySelectorAll('#food-photo-gallery .food-photo-card[data-food-photo-index]').forEach(function (card) {
        var idx = parseInt(card.getAttribute('data-food-photo-index'), 10);
        var photo = data.food.photos[idx];
        if (!photo) return;
        attachPhotoButton(card, 'Change Photo', 'data/food.json', function (newPath) {
          photo.image = newPath;
        });
      });
    }

    // 6. Our Story Photo
    var storyImg = document.getElementById('story-photo');
    if (storyImg && data.story) {
      attachPhotoButton(storyImg.parentElement, 'Change Boutique Photo', 'data/gift-story.json', function (newPath) {
        data.story.image = newPath;
      });
    }

    // 7. Visit Info & Opening Hours
    if (data.meta) {
      makeEditable(document.getElementById('shop-address-line'), {
        filePath: 'data/shop.json',
        getValue: function () { return data.meta.addressLine && data.meta.addressLine[getLang()]; },
        setValue: function (v) { setLocalized(data.meta, 'addressLine', v); }
      });
      makeEditable(document.getElementById('shop-address-hint'), {
        filePath: 'data/shop.json',
        getValue: function () { return data.meta.addressHint && data.meta.addressHint[getLang()]; },
        setValue: function (v) { setLocalized(data.meta, 'addressHint', v); }
      });
      var phoneLink = document.getElementById('shop-phone-link');
      if (phoneLink) {
        phoneLink.onclick = function (e) { e.preventDefault(); };
      }
      makeEditable(document.getElementById('shop-phone-text'), {
        filePath: 'data/shop.json',
        getValue: function () { return data.meta.phoneDisplay; },
        setValue: function (v) {
          data.meta.phoneDisplay = v;
          delete data.meta.phoneHref;
        },
        rerenderAfter: true
      });
      makeEditable(document.getElementById('shop-rating-val'), {
        filePath: 'data/shop.json',
        getValue: function () { return data.meta.googleRating; },
        setValue: function (v) { data.meta.googleRating = v; }
      });

      document.querySelectorAll('#hours-list .hours-row[data-hours-index]').forEach(function (li) {
        var idx = parseInt(li.getAttribute('data-hours-index'), 10);
        var row = data.meta.hours && data.meta.hours[idx];
        if (!row) return;
        makeEditable(li.querySelector('.hours-day'), {
          filePath: 'data/shop.json',
          getValue: function () { return row.day && row.day[getLang()]; },
          setValue: function (v) { setLocalized(row, 'day', v); }
        });

        var timeSpan = li.querySelector('.hours-time');
        if (timeSpan && !timeSpan.querySelector('.aava-time-input')) {
          timeSpan.textContent = '';
          var group = document.createElement('span');
          group.className = 'aava-time-group';

          var openIn = document.createElement('input');
          openIn.type = 'text';
          openIn.className = 'aava-time-input';
          openIn.value = row.open || '09:00';
          openIn.setAttribute('aria-label', 'Opening time');

          var dash = document.createElement('span');
          dash.textContent = '-';

          var closeIn = document.createElement('input');
          closeIn.type = 'text';
          closeIn.className = 'aava-time-input';
          closeIn.value = row.close || '20:00';
          closeIn.setAttribute('aria-label', 'Closing time');

          function syncTime() {
            row.open = openIn.value.trim();
            row.close = closeIn.value.trim();
            delete row.time;
            markDirty('data/shop.json');
            STUDIO.rerender();
          }
          openIn.addEventListener('change', syncTime);
          closeIn.addEventListener('change', syncTime);

          group.appendChild(openIn);
          group.appendChild(dash);
          group.appendChild(closeIn);
          timeSpan.appendChild(group);
        }
      });
    }

    // 8. Payment note (data/shop.json), shown in the service menu and the Timma panel
    ['spa-payments-note', 'timma-payments-line'].forEach(function (id) {
      if (!data.meta) return;
      makeEditable(document.getElementById(id), {
        filePath: 'data/shop.json',
        getValue: function () { return data.meta.paymentsNote && data.meta.paymentsNote[getLang()]; },
        setValue: function (v) { setLocalized(data.meta, 'paymentsNote', v); },
        rerenderAfter: true
      });
    });

    // 9. Every fixed page text (data/texts.json). Buttons use double-click; dropdown
    //    options, placeholders and labels without a spot on the page are in "All texts".
    var texts = ensureTexts(data);
    document.querySelectorAll('[data-text]').forEach(function (el) {
      if (el.tagName === 'OPTION') return;
      var key = el.getAttribute('data-text');
      var isUi = key.indexOf('ui:') === 0;
      var store = isUi ? texts.ui : texts.page;
      var id = isUi ? key.slice(3) : key;
      var options = {
        filePath: 'data/texts.json',
        getValue: function () { return (store[id] && store[id][getLang()]) || ''; },
        setValue: function (v) { setLocalized(store, id, v); },
        rerenderAfter: true
      };
      var button = el.closest('button');
      if (button) {
        bindPromptEdit(el, button, options);
      } else {
        makeEditable(el, options);
      }
    });

    applyPendingImagePreviews();
  }

  function ensureTexts(data) {
    if (!data.texts) data.texts = {};
    if (!data.texts.page) data.texts.page = {};
    if (!data.texts.ui) data.texts.ui = {};
    return data.texts;
  }

  /* ------------------------------------------------------------------------
   * 4b. "All texts" panel: every page text, label and campaign text in EN / FI / VI
   * ------------------------------------------------------------------------ */
  var TEXT_GROUP_NAMES = {
    page: 'Whole page',
    header: 'Header menu',
    'mobile-drawer': 'Mobile menu',
    hero: 'Flower page: top',
    flowers: 'Flower page: flowers',
    spa: 'Flower page: nails & spa',
    food: 'Flower page: Vietnamese food & matcha',
    about: 'Flower page: our story',
    visit: 'Flower page: visit, booking & contact form',
    footer: 'Footer',
    'campaign-backdrop': 'Campaign popup buttons',
    'nails-hero': 'Nails page: top',
    lookbook: 'Nails page: gallery',
    'nail-menu': 'Nails page: service menu'
  };

  function collectLocalized(node, path, out) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(function (child, i) { collectLocalized(child, path.concat(String(i + 1)), out); });
      return;
    }
    if (typeof node.en === 'string' || typeof node.fi === 'string') {
      out.push({ label: path.join(' › '), entry: node });
      return;
    }
    Object.keys(node).forEach(function (k) { collectLocalized(node[k], path.concat(k), out); });
  }

  function openAllTextsPanel() {
    var data = STUDIO.getData();
    if (!data) return;
    var texts = ensureTexts(data);

    var sections = [];
    var groups = {};
    Object.keys(texts.page).forEach(function (key) {
      var g = key.split('.')[0];
      if (!groups[g]) {
        groups[g] = { title: TEXT_GROUP_NAMES[g] || g, file: 'data/texts.json', rows: [] };
        sections.push(groups[g]);
      }
      groups[g].rows.push({ label: key.slice(g.length + 1), entry: texts.page[key] });
    });
    sections.push({
      title: 'Buttons, labels & messages',
      hint: 'Keep words in {curly brackets} exactly as they are: the site fills them in (a name, a price, a number).',
      file: 'data/texts.json',
      rows: Object.keys(texts.ui).map(function (k) { return { label: k, entry: texts.ui[k] }; })
    });
    var campaignRows = [];
    collectLocalized(data.campaignPopup, [], campaignRows);
    if (campaignRows.length) {
      sections.push({ title: 'Campaign popup & banner', file: 'data/campaign.json', rows: campaignRows });
    }

    var backdrop = document.createElement('div');
    backdrop.className = 'aava-modal-backdrop';
    var card = document.createElement('div');
    card.className = 'aava-modal-card aava-modal-card-wide aava-texts-card';
    var inner = document.createElement('div');
    inner.className = 'aava-modal-inner';

    var head = document.createElement('div');
    head.className = 'aava-texts-head';
    head.innerHTML =
      '<h3 class="aava-modal-title">All texts</h3>' +
      '<p class="aava-modal-desc">Every text on the site in English, Finnish and Vietnamese. Changes show on the page right away; press Save &amp; Publish when you are done.</p>';
    var search = document.createElement('input');
    search.type = 'search';
    search.className = 'aava-modal-input';
    search.placeholder = 'Search texts…';
    head.appendChild(search);

    var list = document.createElement('div');
    list.className = 'aava-texts-list';

    var rerenderTimer = null;
    function scheduleRerender() {
      window.clearTimeout(rerenderTimer);
      rerenderTimer = window.setTimeout(function () { STUDIO.rerender(); }, 350);
    }

    sections.forEach(function (section) {
      var box = document.createElement('section');
      box.className = 'aava-texts-group';
      var h = document.createElement('h4');
      h.textContent = section.title;
      box.appendChild(h);
      if (section.hint) {
        var hint = document.createElement('p');
        hint.className = 'aava-texts-hint';
        hint.textContent = section.hint;
        box.appendChild(hint);
      }
      section.rows.forEach(function (row) {
        var rowEl = document.createElement('div');
        rowEl.className = 'aava-text-row';
        var label = document.createElement('div');
        label.className = 'aava-text-key';
        label.textContent = row.label;
        rowEl.appendChild(label);
        var haystack = [section.title, row.label];
        ['en', 'fi', 'vi'].forEach(function (lang) {
          var field = document.createElement('label');
          field.className = 'aava-text-field';
          var tag = document.createElement('span');
          tag.textContent = lang.toUpperCase();
          var area = document.createElement('textarea');
          area.className = 'aava-modal-input';
          area.rows = 2;
          area.value = row.entry[lang] || '';
          haystack.push(area.value);
          area.addEventListener('input', function () {
            row.entry[lang] = area.value;
            markDirty(section.file);
            scheduleRerender();
          });
          field.appendChild(tag);
          field.appendChild(area);
          rowEl.appendChild(field);
        });
        rowEl.setAttribute('data-search', haystack.join(' ').toLowerCase());
        box.appendChild(rowEl);
      });
      list.appendChild(box);
    });

    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      list.querySelectorAll('.aava-texts-group').forEach(function (box) {
        var shown = 0;
        box.querySelectorAll('.aava-text-row').forEach(function (rowEl) {
          var hit = !q || rowEl.getAttribute('data-search').indexOf(q) !== -1;
          rowEl.hidden = !hit;
          if (hit) shown += 1;
        });
        box.hidden = shown === 0;
      });
    });

    var actions = document.createElement('div');
    actions.className = 'aava-modal-actions';
    var doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'btn btn-primary btn-sm';
    doneBtn.textContent = 'Done';
    doneBtn.addEventListener('click', function () {
      window.clearTimeout(rerenderTimer);
      backdrop.remove();
      STUDIO.rerender();
    });
    actions.appendChild(doneBtn);

    inner.appendChild(head);
    inner.appendChild(list);
    inner.appendChild(actions);
    card.appendChild(inner);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
    search.focus();
  }

  /* ------------------------------------------------------------------------
   * 4. Gift Card Dropdown Options Modal (Clean Small Popover)
   * ------------------------------------------------------------------------ */
  function openGiftOptionsModal() {
    var data = STUDIO.getData();
    if (!data || !data.giftBuilder) return;
    var lang = getLang();

    var backdrop = document.createElement('div');
    backdrop.className = 'aava-modal-backdrop';

    var card = document.createElement('div');
    card.className = 'aava-modal-card aava-modal-card-wide';

    var inner = document.createElement('div');
    inner.className = 'aava-modal-inner';

    var h = document.createElement('h3');
    h.className = 'aava-modal-title';
    h.textContent = '2-in-1 Gift Card Options (' + lang.toUpperCase() + ')';

    var p = document.createElement('p');
    p.className = 'aava-modal-desc';
    p.textContent = 'Update the dropdown labels and Euro prices used in the live 2-in-1 Gift Card total calculator.';

    var listsWrap = document.createElement('div');

    function renderGroup(title, arr) {
      var section = document.createElement('div');
      section.style.marginBottom = '1rem';
      var sub = document.createElement('h4');
      sub.style.fontSize = '0.9rem';
      sub.style.marginBottom = '0.5rem';
      sub.textContent = title;
      section.appendChild(sub);

      arr.forEach(function (item, idx) {
        var row = document.createElement('div');
        row.className = 'aava-gift-row';

        var labelIn = document.createElement('input');
        labelIn.type = 'text';
        labelIn.className = 'aava-modal-input';
        labelIn.value = (item.label && item.label[lang]) || '';
        labelIn.placeholder = 'Label (e.g. Roses (35€))';
        labelIn.addEventListener('input', function () {
          setLocalized(item, 'label', labelIn.value);
          markDirty('data/gift-story.json');
        });

        var priceIn = document.createElement('input');
        priceIn.type = 'number';
        priceIn.className = 'aava-modal-input';
        priceIn.value = item.price || 0;
        priceIn.min = '0';
        priceIn.addEventListener('input', function () {
          item.price = Number(priceIn.value) || 0;
          markDirty('data/gift-story.json');
        });

        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'aava-mini-btn aava-mini-btn-danger';
        del.textContent = 'Remove';
        del.addEventListener('click', function () {
          if (arr.length <= 1) return;
          arr.splice(idx, 1);
          markDirty('data/gift-story.json');
          rebuild();
        });

        row.appendChild(labelIn);
        row.appendChild(priceIn);
        row.appendChild(del);
        section.appendChild(row);
      });

      var addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'aava-mini-btn';
      addBtn.textContent = '+ Add Option';
      addBtn.addEventListener('click', function () {
        arr.push({
          id: 'opt-' + Date.now().toString(36).slice(-4),
          price: 40,
          serviceOption: 'nails',
          label: { en: 'New Option (40€)', fi: 'Uusi vaihtoehto (40€)' }
        });
        markDirty('data/gift-story.json');
        rebuild();
      });
      section.appendChild(addBtn);
      return section;
    }

    function rebuild() {
      listsWrap.innerHTML = '';
      listsWrap.appendChild(renderGroup('Bouquet Choices (€)', data.giftBuilder.bouquets));
      listsWrap.appendChild(renderGroup('Spa Treatment Choices (€)', data.giftBuilder.treatments));
    }
    rebuild();

    var actions = document.createElement('div');
    actions.className = 'aava-modal-actions';
    var doneBtn = document.createElement('button');
    doneBtn.type = 'button';
    doneBtn.className = 'btn btn-primary btn-sm';
    doneBtn.textContent = 'Done';
    doneBtn.addEventListener('click', function () {
      backdrop.remove();
      STUDIO.rerender();
    });
    actions.appendChild(doneBtn);

    inner.appendChild(h);
    inner.appendChild(p);
    inner.appendChild(listsWrap);
    inner.appendChild(actions);
    card.appendChild(inner);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
  }

  /* ------------------------------------------------------------------------
   * 5. Floating Owner Dock & Publish Flow
   * ------------------------------------------------------------------------ */
  function buildFilePayload() {
    var data = STUDIO.getData();
    var files = {};
    if (dirtyFiles['data/shop.json']) {
      files['data/shop.json'] = data.meta;
    }
    if (dirtyFiles['data/flowers.json']) {
      files['data/flowers.json'] = {
        folioTabs: data.folioTabs,
        items: data.flowers
      };
    }
    if (dirtyFiles['data/spa.json']) {
      files['data/spa.json'] = data.spa;
    }
    if (dirtyFiles['data/food.json']) {
      files['data/food.json'] = data.food;
    }
    if (dirtyFiles['data/texts.json']) {
      files['data/texts.json'] = data.texts;
    }
    if (dirtyFiles['data/campaign.json']) {
      files['data/campaign.json'] = data.campaignPopup;
    }
    if (dirtyFiles['data/gift-story.json']) {
      files['data/gift-story.json'] = {
        giftBuilder: data.giftBuilder,
        story: data.story
      };
    }
    var images = Object.keys(pendingImages).map(function (k) {
      return pendingImages[k];
    });
    return { files: files, images: images };
  }

  function publishChanges(publishBtn) {
    if (!hasUnsavedChanges()) return;
    if (isLocalPreview) {
      showToast('Local Preview: Deploy on Cloudflare to publish changes live in 1 click.');
      return;
    }

    var payload = buildFilePayload();
    publishBtn.disabled = true;
    var origText = publishBtn.textContent;
    publishBtn.textContent = 'Publishing...';

    window.fetch('/api/publish', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, status: res.status, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok) {
          if (result.status === 401) {
            isAuthenticated = false;
            showLoginModal('Your session expired. Sign in again to publish your unsaved changes.');
          }
          throw new Error((result.body && result.body.error) || 'Publish failed.');
        }
        originalSnapshot = clone(STUDIO.getData());
        dirtyFiles = {};
        pendingImages = {};
        clearDraft();
        updateDockUI();
        showToast('Published! Your live website updates automatically in ~20 seconds.');
      })
      .catch(function (err) {
        showToast(err.message || 'Could not publish right now.', true);
      })
      .finally(function () {
        publishBtn.disabled = !hasUnsavedChanges();
        publishBtn.textContent = origText;
      });
  }

  function exitEditMode() {
    if (hasUnsavedChanges() && !window.confirm('You have unsaved changes. Exit Edit Mode anyway?')) {
      return;
    }
    try { sessionStorage.removeItem('aava-edit-mode'); } catch (_) {}
    clearDraft();
    var done = function () {
      var cleanUrl = window.location.href.split('?')[0].split('#')[0];
      window.location.href = cleanUrl;
    };
    if (isLocalPreview) {
      done();
      return;
    }
    window.fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' })
      .catch(function () {})
      .finally(done);
  }

  function updateDockUI() {
    if (!dockEl) return;
    var data = STUDIO.getData();
    var dirty = hasUnsavedChanges();
    var count = Object.keys(dirtyFiles).length + Object.keys(pendingImages).length;

    var dot = dockEl.querySelector('#aava-dock-dot');
    var status = dockEl.querySelector('#aava-dock-status');
    var langBtn = dockEl.querySelector('#aava-dock-lang');
    var discardBtn = dockEl.querySelector('#aava-dock-discard');
    var pubBtn = dockEl.querySelector('#aava-dock-publish');

    if (dot) dot.className = 'aava-dock-dot' + (dirty ? ' is-dirty' : '');
    if (status) {
      if (isLocalPreview) {
        status.textContent = dirty ? 'Local preview (' + count + ' edited)' : 'Local preview · Click any text or photo to try';
      } else {
        status.textContent = dirty ? 'Unsaved changes ready to publish' : 'Click any text, price, or photo to edit';
      }
    }
    if (langBtn) langBtn.textContent = 'Editing: ' + getLang().toUpperCase();
    if (discardBtn) discardBtn.disabled = !dirty;
    if (pubBtn) pubBtn.disabled = !dirty;
  }

  function mountOwnerDock() {
    if (dockEl) return;
    dockEl = document.createElement('aside');
    dockEl.id = 'aava-owner-dock';
    dockEl.className = 'aava-owner-dock';
    dockEl.setAttribute('aria-label', 'Owner Visual Editor Controls');

    dockEl.innerHTML =
      '<div class="aava-dock-group">' +
        '<span class="aava-dock-badge"><span id="aava-dock-dot" class="aava-dock-dot"></span><span>Owner Edit Mode</span></span>' +
        '<span id="aava-dock-status" class="aava-dock-status"></span>' +
      '</div>' +
      '<div class="aava-dock-group aava-dock-pages" role="group" aria-label="Switch page">' +
        '<button type="button" class="aava-dock-btn aava-dock-page" data-page-target="home">Home</button>' +
        '<button type="button" class="aava-dock-btn aava-dock-page" data-page-target="nails">Nails &amp; Spa</button>' +
      '</div>' +
      '<div class="aava-dock-group">' +
        '<button type="button" id="aava-dock-lang" class="aava-dock-btn">Editing: EN</button>' +
        '<button type="button" id="aava-dock-texts" class="aava-dock-btn">All texts</button>' +
        '<button type="button" id="aava-dock-discard" class="aava-dock-btn" disabled>Discard</button>' +
        '<button type="button" id="aava-dock-publish" class="aava-dock-btn aava-dock-btn-primary" disabled>Save &amp; Publish</button>' +
        '<button type="button" id="aava-dock-exit" class="aava-dock-btn">Exit</button>' +
      '</div>';

    document.body.appendChild(dockEl);

    dockEl.querySelector('#aava-dock-lang').addEventListener('click', function () {
      var cur = getLang();
      var next = cur === 'en' ? 'fi' : (cur === 'fi' ? 'vi' : 'en');
      STUDIO.setLang(next);
      updateDockUI();
    });

    var base = document.body.getAttribute('data-base') || '.';
    var currentPage = document.body.getAttribute('data-page') === 'nails' ? 'nails' : 'home';
    var pageUrls = { home: base + '/index.html', nails: base + '/nails/index.html' };
    dockEl.querySelectorAll('.aava-dock-page').forEach(function (btn) {
      var target = btn.getAttribute('data-page-target');
      if (target === currentPage) {
        btn.setAttribute('aria-current', 'page');
        btn.disabled = true;
        return;
      }
      btn.addEventListener('click', function () { goToPage(pageUrls[target]); });
    });

    dockEl.querySelector('#aava-dock-texts').addEventListener('click', openAllTextsPanel);

    dockEl.querySelector('#aava-dock-discard').addEventListener('click', function () {
      if (!originalSnapshot) return;
      if (!window.confirm('Discard all unsaved edits?')) return;
      dirtyFiles = {};
      pendingImages = {};
      clearDraft();
      STUDIO.setData(clone(originalSnapshot));
      updateDockUI();
      showToast('Unsaved changes discarded.');
    });

    var pubBtn = dockEl.querySelector('#aava-dock-publish');
    pubBtn.addEventListener('click', function () {
      publishChanges(pubBtn);
    });

    dockEl.querySelector('#aava-dock-exit').addEventListener('click', exitEditMode);
    updateDockUI();
  }

  /* ------------------------------------------------------------------------
   * 6. Login Modal & Session Bootstrap
   * ------------------------------------------------------------------------ */
  function startEditingSession() {
    isAuthenticated = true;
    try { sessionStorage.setItem('aava-edit-mode', '1'); } catch (_) {}
    document.body.classList.add('aava-edit-active');
    var restored = !originalSnapshot && restoreDraft();
    if (!originalSnapshot) {
      originalSnapshot = clone(STUDIO.getData());
    }
    mountOwnerDock();
    bindEditablePage();
    updateDockUI();
    if (restored) showToast('Your unsaved changes came with you. Publish when ready.');
    return restored;
  }

  function showLoginModal(customMessage) {
    var existing = document.getElementById('aava-login-backdrop');
    if (existing) existing.remove();

    var backdrop = document.createElement('div');
    backdrop.id = 'aava-login-backdrop';
    backdrop.className = 'aava-modal-backdrop';

    var card = document.createElement('div');
    card.className = 'aava-modal-card';

    var inner = document.createElement('form');
    inner.className = 'aava-modal-inner';

    inner.innerHTML =
      '<h2 class="aava-modal-title">Aava Owner Sign In</h2>' +
      '<p class="aava-modal-desc">' +
        (customMessage || 'Enter your owner password to edit prices, text, photos, and the seasonal pop-up directly on your website.') +
      '</p>' +
      '<input type="password" id="aava-owner-password" class="aava-modal-input" placeholder="Owner password" autocomplete="current-password" required>' +
      '<div id="aava-login-error" class="aava-modal-error" role="alert"></div>' +
      '<div class="aava-modal-actions">' +
        '<button type="button" id="aava-login-cancel" class="btn btn-secondary btn-sm">Back to Site</button>' +
        '<button type="submit" id="aava-login-submit" class="btn btn-primary btn-sm">Unlock Editor</button>' +
      '</div>';

    card.appendChild(inner);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);

    var input = inner.querySelector('#aava-owner-password');
    var errEl = inner.querySelector('#aava-login-error');
    var submitBtn = inner.querySelector('#aava-login-submit');
    input.focus();

    inner.querySelector('#aava-login-cancel').addEventListener('click', function () {
      try { sessionStorage.removeItem('aava-edit-mode'); } catch (_) {}
      clearDraft();
      backdrop.remove();
      var cleanUrl = window.location.href.split('?')[0].split('#')[0];
      window.location.href = cleanUrl;
    });

    inner.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.textContent = '';
      submitBtn.disabled = true;
      submitBtn.textContent = 'Checking...';

      window.fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: input.value })
      })
        .then(function (res) {
          return res.json().then(function (body) {
            return { ok: res.ok, body: body };
          });
        })
        .then(function (result) {
          if (!result.ok) {
            throw new Error((result.body && result.body.error) || 'Incorrect password.');
          }
          backdrop.remove();
          if (!startEditingSession()) showToast('Signed in! Click any text, price, or photo to edit.');
        })
        .catch(function (err) {
          errEl.textContent = err.message || 'Sign in failed.';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Unlock Editor';
          input.select();
        });
    });
  }

  document.addEventListener('aava:rendered', function () {
    if (isAuthenticated) {
      bindEditablePage();
      updateDockUI();
    }
  });

  window.addEventListener('beforeunload', function (e) {
    if (isAuthenticated && hasUnsavedChanges() && !skipUnloadWarning) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  // Boot: Check live /api/auth session (or unlock Local Preview on file://)
  if (window.location.protocol === 'file:') {
    isLocalPreview = true;
    if (!startEditingSession()) showToast('Local Preview Mode: Click any text, price, or photo to try editing.');
  } else {
    window.fetch('/api/auth', { credentials: 'same-origin' })
      .then(function (res) {
        if (res.status === 404) {
          isLocalPreview = true;
          if (!startEditingSession()) showToast('Preview Mode: Deploy to Cloudflare to enable 1-click live publishing.');
          return null;
        }
        return res.json();
      })
      .then(function (body) {
        if (!body) return;
        if (body.authenticated) {
          startEditingSession();
        } else {
          showLoginModal();
        }
      })
      .catch(function () {
        isLocalPreview = true;
        startEditingSession();
      });
  }
})();
