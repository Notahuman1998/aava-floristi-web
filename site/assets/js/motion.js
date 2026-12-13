/* Aava Floristi & Spa — Nordic Evening Conservatory GSAP Motion System (v5, soft)
 * One focal moment (the candlelit hero opening), then quiet supporting motion:
 * headings come into focus, photos bloom open through a round mask, cards rise softly.
 * Official GSAP 3.13 + ScrollTrigger + Flip + ScrollToPlugin:
 * - Respects prefers-reduced-motion and Owner Edit Mode (?edit=1) via gsap.matchMedia()
 * - Compositor-only transforms (x, y, scale, scaleX, clipPath, autoAlpha)
 * - Top-to-bottom ScrollTrigger creation order + debounced ScrollTrigger.refresh()
 * - gsap.quickTo() desktop conservatory depth parallax (zero per-frame tween allocation)
 */

(function () {
  'use strict';

  var initialized = false;
  var motionEnabled = false;
  var mm = null;
  var refreshTimer = null;
  var totalTween = null;

  function isEditModeActive() {
    try {
      var qs = new URLSearchParams(window.location.search);
      if (qs.get('edit') === '1' || sessionStorage.getItem('aava-edit-mode') === '1') {
        return true;
      }
    } catch (_) {}
    return document.body && document.body.classList.contains('aava-edit-active');
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function getHeaderOffset() {
    var header = document.querySelector('.folio-header');
    return (header ? header.offsetHeight : 72) + 16;
  }

  function scheduleRefresh() {
    if (!motionEnabled || !window.ScrollTrigger) return;
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(function () {
      try {
        window.ScrollTrigger.refresh();
      } catch (_) {}
    }, 120);
  }

  function initAnchorSmoothScroll() {
    if (!window.gsap || !window.ScrollToPlugin) return;
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (!motionEnabled || isEditModeActive()) return;
        var href = link.getAttribute('href');
        if (!href || href === '#') {
          if (href === '#') {
            e.preventDefault();
            scrollToTarget(0);
          }
          return;
        }
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        scrollToTarget(target);
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', href);
        }
      });
    });
  }

  function scrollToTarget(target) {
    if (!motionEnabled || !window.gsap || !window.ScrollToPlugin || prefersReducedMotion()) {
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'auto' });
      } else if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'auto' });
      }
      return;
    }

    var scrollConfig = typeof target === 'number'
      ? { y: target, autoKill: true }
      : { y: target, offsetY: getHeaderOffset(), autoKill: true };

    window.gsap.to(window, {
      duration: 0.78,
      scrollTo: scrollConfig,
      ease: 'power3.inOut',
      overwrite: 'auto'
    });
  }

  /* Wrap each word of a heading in an inline span so the words can come into focus one by
   * one. Inline (not inline-block) keeps the italic ::first-line styling and normal wrapping.
   * restore() puts the plain text back so the editor and language switch see a normal heading. */
  function splitWords(el) {
    if (!el) return null;
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return null;
    el.textContent = '';
    var words = [];
    text.split(' ').forEach(function (word, i) {
      if (i) el.appendChild(document.createTextNode(' '));
      var span = document.createElement('span');
      span.className = 'motion-word';
      span.textContent = word;
      el.appendChild(span);
      words.push(span);
    });
    return {
      words: words,
      restore: function () {
        if (el.querySelector('.motion-word')) el.textContent = text;
      }
    };
  }

  /* The focal moment: a candlelit opening. The light pools warm up (CSS), the headline comes
   * into focus word by word, and the main photo blooms open through a soft rounded mask. */
  var BLOOM_FROM = 'inset(14% 12% 14% 12% round 50%)';
  var BLOOM_TO = 'inset(0% 0% 0% 0% round 0%)';

  /* On a slow connection the hero may already be on screen before the content data arrives.
   * Then it must not vanish and replay: skip the opening once the page has been seen for 250 ms. */
  function heroAlreadySeen() {
    try {
      var fcp = performance.getEntriesByName('first-contentful-paint')[0];
      return !!fcp && performance.now() - fcp.startTime > 250;
    } catch (_) {
      return false;
    }
  }

  function setupHeroOpening(isDesktop) {
    var gsap = window.gsap;
    var isNails = document.body && document.body.getAttribute('data-page') === 'nails';
    var hero = document.querySelector(isNails ? '.lookbook-hero' : '.conservatory-hero');
    if (!hero || heroAlreadySeen()) return;

    var title = hero.querySelector('.hero-display-title');
    var lead = hero.querySelector('.hero-lead');
    var split = splitWords(title);
    var tl = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: function () { if (split) split.restore(); }
    });
    tl.addLabel('dawn', 0.1);

    if (split) {
      tl.fromTo(split.words,
        { autoAlpha: 0, filter: 'blur(10px)' },
        { autoAlpha: 1, filter: 'blur(0px)', duration: 1.1, stagger: 0.075, ease: 'power2.out', clearProps: 'opacity,visibility,filter' },
        'dawn');
    }
    if (lead) {
      tl.from(lead, { autoAlpha: 0, y: 8, filter: 'blur(6px)', duration: 1.1, clearProps: 'transform,opacity,visibility,filter' }, 'dawn+=0.45');
    }

    if (isNails) {
      var nBack = hero.querySelector('.lookbook-back-link');
      var nActions = hero.querySelectorAll('.lookbook-hero-actions .btn');
      var nFrame = hero.querySelector('.lookbook-hero-frame');
      var nImg = nFrame ? nFrame.querySelector('img') : null;
      if (nBack) tl.from(nBack, { autoAlpha: 0, duration: 0.8, clearProps: 'opacity,visibility' }, 'dawn');
      if (nActions.length) tl.from(nActions, { autoAlpha: 0, y: 10, duration: 0.9, stagger: 0.08, clearProps: 'transform,opacity,visibility' }, 'dawn+=0.6');
      if (nFrame) tl.from(nFrame, { autoAlpha: 0, duration: 0.9, clearProps: 'opacity,visibility' }, 'dawn');
      if (nImg) {
        tl.fromTo(nImg, { clipPath: BLOOM_FROM, scale: 1.14 }, { clipPath: BLOOM_TO, scale: 1, duration: 1.8, clearProps: 'clipPath,transform' }, 'dawn+=0.1');
      }
      return;
    }

    var pocket = hero.querySelector('#gift-pocket');
    var tabs = hero.querySelectorAll('#folio-tabs .folio-tab-btn');
    var mainPlate = hero.querySelector('.hero-plate-main');
    var mainImg = mainPlate ? mainPlate.querySelector('img') : null;
    var insetPlate = hero.querySelector('.hero-plate-inset');
    var priceItems = hero.querySelectorAll('#hero-price-list .hero-price-item');

    if (mainPlate) tl.from(mainPlate, { autoAlpha: 0, duration: 0.9, clearProps: 'opacity,visibility' }, 'dawn');
    if (mainImg) {
      tl.fromTo(mainImg, { clipPath: BLOOM_FROM, scale: 1.14 }, { clipPath: BLOOM_TO, scale: 1, duration: 1.8, clearProps: 'clipPath,transform' }, 'dawn+=0.1');
    }
    if (tabs.length) tl.from(tabs, { autoAlpha: 0, duration: 0.8, stagger: 0.06, clearProps: 'opacity,visibility' }, 'dawn+=0.5');
    if (pocket) tl.from(pocket, { autoAlpha: 0, y: 16, duration: 1.2, clearProps: 'transform,opacity,visibility' }, 'dawn+=0.55');
    if (insetPlate) tl.from(insetPlate, { autoAlpha: 0, y: isDesktop ? 34 : 18, duration: 1.3, clearProps: 'opacity,visibility' }, 'dawn+=0.7');
    if (priceItems.length) tl.from(priceItems, { autoAlpha: 0, duration: 0.8, stagger: 0.05, clearProps: 'opacity,visibility' }, 'dawn+=0.9');
  }

  /* Reduced motion: no movement, no blur. The hero only settles in with a short, quiet fade. */
  function setupReducedOpening() {
    var gsap = window.gsap;
    var hero = document.querySelector('.conservatory-hero, .lookbook-hero');
    if (!hero || heroAlreadySeen()) return;
    var parts = hero.querySelectorAll('.hero-display-title, .hero-lead, .hero-plate-main, .lookbook-hero-frame');
    if (parts.length) gsap.from(parts, { autoAlpha: 0, duration: 0.5, stagger: 0.06, ease: 'power1.out', clearProps: 'opacity,visibility' });
  }

  /* The hero light pools breathe slowly in CSS; pause them while the hero is off screen. */
  function setupLightRest() {
    var hero = document.querySelector('.conservatory-hero, .lookbook-hero');
    if (!hero) return;
    window.ScrollTrigger.create({
      trigger: hero,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: function (self) { hero.classList.toggle('is-resting', !self.isActive); }
    });
  }

  function setupConservatoryPointerDepth() {
    var gsap = window.gsap;
    var hero = document.querySelector('.conservatory-hero');
    var inset = hero ? hero.querySelector('.hero-plate-inset') : null;
    if (!hero || !inset) return null;

    var xTo = gsap.quickTo(inset, 'x', { duration: 0.65, ease: 'power3.out' });
    var yTo = gsap.quickTo(inset, 'y', { duration: 0.65, ease: 'power3.out' });
    var glowXTo = gsap.quickTo(hero, '--glow-x', { duration: 0.8, ease: 'power2.out', unit: '%' });
    var glowYTo = gsap.quickTo(hero, '--glow-y', { duration: 0.8, ease: 'power2.out', unit: '%' });

    function onMove(e) {
      var rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;
      var dx = (nx - 0.5) * -14;
      var dy = (ny - 0.5) * -10;
      xTo(dx);
      yTo(dy);
      glowXTo(72 + (nx - 0.5) * 24);
      glowYTo(24 + (ny - 0.5) * 20);
    }

    function onLeave() {
      xTo(0);
      yTo(0);
      glowXTo(86);
      glowYTo(24);
    }

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });

    return function () {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }

  function setupScrollChoreography(isDesktop) {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    // 1. Subtle Conservatory Scroll Progress Hairline under Sticky Header
    var progressBar = document.getElementById('scroll-progress-bar');
    if (progressBar) {
      gsap.set(progressBar, { scaleX: 0, transformOrigin: 'left center' });
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2
        }
      });
    }

    // 2. Desktop Layered Conservatory Hero Parallax
    if (isDesktop) {
      var hero = document.querySelector('.conservatory-hero');
      var mainPlate = hero ? hero.querySelector('.hero-plate-main') : null;
      var insetPlate = hero ? hero.querySelector('.hero-plate-inset') : null;
      if (hero && mainPlate && insetPlate) {
        gsap.to(mainPlate, {
          yPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6
          }
        });
        gsap.to(insetPlate, {
          yPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6
          }
        });
      }
    }

    // 3. Section headings come into focus (a soft focus pull, not a slide)
    gsap.utils.toArray('.folio-section .section-heading-row, #nail-menu .spa-detail-ledger-head').forEach(function (heading) {
      gsap.from(heading, {
        autoAlpha: 0,
        y: 8,
        filter: 'blur(8px)',
        duration: 1.1,
        ease: 'expo.out',
        clearProps: 'transform,opacity,visibility,filter',
        scrollTrigger: { trigger: heading, start: 'top 88%', once: true }
      });
    });

    // A gentle rise for supporting blocks: small travel, long soft settle
    function softRise(targets, trigger, stagger) {
      if (!targets || !targets.length || !trigger) return;
      gsap.from(targets, {
        autoAlpha: 0,
        y: 14,
        duration: 1,
        stagger: stagger || 0,
        ease: 'expo.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: trigger, start: 'top 90%', once: true }
      });
    }

    // Photos bloom open inside their frame: the frame fades in, the image opens through a soft round mask
    function bloom(frame, img) {
      if (!frame || !img) return;
      var tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        scrollTrigger: { trigger: frame, start: 'top 86%', once: true }
      });
      tl.from(frame, { autoAlpha: 0, duration: 0.9, clearProps: 'opacity,visibility' }, 0)
        .fromTo(img, { clipPath: BLOOM_FROM }, { clipPath: BLOOM_TO, duration: 1.6, clearProps: 'clipPath' }, 0.05);
    }

    // 4 + 5. Flower and nail cards: a soft batched rise, the photo inside settles from a slight zoom
    function cardBatch(cards, mediaSelector) {
      if (!cards.length) return;
      gsap.set(cards, { y: 18, autoAlpha: 0 });
      ScrollTrigger.batch(cards, {
        interval: 0.1,
        batchMax: 4,
        start: 'top 90%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 1.1,
            stagger: 0.09,
            ease: 'expo.out',
            overwrite: true,
            clearProps: 'transform,opacity,visibility'
          });
          var imgs = batch.map(function (card) { return card.querySelector(mediaSelector); }).filter(Boolean);
          if (imgs.length) {
            gsap.fromTo(imgs, { scale: 1.08 }, { scale: 1, duration: 1.6, stagger: 0.09, ease: 'expo.out', clearProps: 'transform' });
          }
        }
      });
    }
    cardBatch(gsap.utils.toArray('#flower-grid .catalog-plate'), '.catalog-media img');
    cardBatch(gsap.utils.toArray('#nail-gallery-grid .nail-plate'), '.nail-plate-media img');

    // 6. Stitched custom order / gift bridge strips
    gsap.utils.toArray('.custom-order-strip').forEach(function (strip) { softRise([strip], strip); });

    // 7. Spa room photo blooms; lookbook thumbs and ritual cards rise softly
    var spaRoom = document.querySelector('.spa-room-figure');
    bloom(spaRoom, spaRoom ? spaRoom.querySelector('img') : null);
    softRise(gsap.utils.toArray('#spa-lookbook-teaser .lookbook-teaser-thumb'), document.querySelector('.lookbook-teaser-card'), 0.08);
    gsap.utils.toArray('.spa-ritual-notes').forEach(function (notes) { softRise(notes.querySelectorAll('.ritual-card'), notes, 0.1); });

    // 7b. Vietnamese takeaway menu & photos (#food)
    var foodMenu = document.querySelector('#food .food-menu-card');
    if (foodMenu) softRise([foodMenu], foodMenu);
    var foodGallery = document.getElementById('food-photo-gallery');
    if (foodGallery) softRise(foodGallery.querySelectorAll('.food-photo-card'), foodGallery, 0.09);

    // 8. Story panorama blooms, then drifts gently with scroll on desktop (#about)
    var storyFrame = document.querySelector('#about .story-frame');
    var storyMedia = storyFrame ? storyFrame.querySelector('.story-frame-media') : null;
    var storyImg = storyFrame ? storyFrame.querySelector('img') : null;
    bloom(storyFrame, storyMedia);
    if (isDesktop && storyFrame && storyImg) {
      gsap.fromTo(storyImg,
        { yPercent: -5, scale: 1.1 },
        {
          yPercent: 5,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: { trigger: storyFrame, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
        }
      );
    }
    var storyGrid = document.querySelector('#about .story-grid');
    if (storyGrid) softRise(storyGrid.children, storyGrid, 0.1);

    // 9. Visit ledger and the paper booking panel (#visit)
    var visitGrid = document.querySelector('#visit .visit-grid');
    if (visitGrid) {
      softRise(visitGrid.querySelectorAll('.visit-block, .review-colophon'), visitGrid, 0.08);
      var reqPanel = visitGrid.querySelector('.request-panel');
      softRise(reqPanel ? [reqPanel] : [], reqPanel);
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;

    if (!window.gsap || !window.ScrollTrigger || !window.Flip || !window.ScrollToPlugin) {
      return;
    }

    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger, window.Flip, window.ScrollToPlugin);

    if (isEditModeActive()) {
      motionEnabled = false;
      return;
    }
    if (prefersReducedMotion()) {
      motionEnabled = false;
      setupReducedOpening();
      return;
    }

    mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: '(min-width: 1020px)',
        isMobile: '(max-width: 1019px)',
        isFinePointer: '(hover: hover) and (pointer: fine)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      function (context) {
        var cond = context.conditions;
        if (cond.reduceMotion || isEditModeActive()) {
          motionEnabled = false;
          document.documentElement.classList.remove('has-gsap');
          return;
        }

        motionEnabled = true;
        document.documentElement.classList.add('has-gsap');

        setupHeroOpening(cond.isDesktop);
        setupScrollChoreography(cond.isDesktop);
        setupLightRest();

        var pointerCleanup = null;
        if (cond.isDesktop && cond.isFinePointer) {
          pointerCleanup = setupConservatoryPointerDepth();
        }

        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(scheduleRefresh);
        }

        return function () {
          if (pointerCleanup) pointerCleanup();
        };
      }
    );

    initAnchorSmoothScroll();
  }

  /* ------------------------------------------------------------------------
   * Interactive Motion Hooks called from assets/app.js
   * ------------------------------------------------------------------------ */
  function animatePhotoSwap(imgEl) {
    if (!motionEnabled || !window.gsap || !imgEl) return;
    window.gsap.fromTo(
      imgEl,
      { scale: 1.055, opacity: 0.42 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.56,
        ease: 'power2.out',
        overwrite: 'auto',
        clearProps: 'transform,opacity'
      }
    );
  }

  function animateGiftTotal(totalEl, fromVal, toVal, pocketEl) {
    if (!totalEl) return;
    if (!motionEnabled || !window.gsap) {
      totalEl.textContent = toVal + '€';
      return;
    }
    if (totalTween) totalTween.kill();
    var counter = { val: Number(fromVal) || 0 };
    totalTween = window.gsap.to(counter, {
      val: Number(toVal) || 0,
      duration: 0.42,
      ease: 'power2.out',
      onUpdate: function () {
        totalEl.textContent = Math.round(counter.val) + '€';
      },
      onComplete: function () {
        totalEl.textContent = toVal + '€';
      }
    });

    if (pocketEl) {
      window.gsap.fromTo(
        pocketEl,
        { y: -3 },
        {
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform'
        }
      );
    }
  }

  function flipFilter(grid, selector, mutateFn) {
    if (!motionEnabled || !window.gsap || !window.Flip || !grid || isEditModeActive()) {
      mutateFn();
      scheduleRefresh();
      return;
    }

    var gsap = window.gsap;
    var Flip = window.Flip;
    var items = gsap.utils.toArray(grid.querySelectorAll(selector));
    var state = Flip.getState(items);

    mutateFn();

    Flip.from(state, {
      targets: items,
      duration: 0.52,
      ease: 'power3.inOut',
      stagger: 0.035,
      scale: true,
      absoluteOnLeave: true,
      nested: true,
      onEnter: function (elements) {
        return gsap.fromTo(
          elements,
          { autoAlpha: 0, scale: 0.94, y: 14 },
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 0.46,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility'
          }
        );
      },
      onLeave: function (elements) {
        return gsap.to(elements, {
          autoAlpha: 0,
          scale: 0.94,
          duration: 0.24,
          ease: 'power2.in'
        });
      },
      onComplete: function () {
        items.forEach(function (el) {
          if (!el.classList.contains('is-hidden')) {
            gsap.set(el, { clearProps: 'transform,opacity,visibility' });
          }
        });
        scheduleRefresh();
      }
    });
  }

  function animateSpaLedger(listEl, addonsBox) {
    if (!motionEnabled || !window.gsap || !listEl) {
      scheduleRefresh();
      return;
    }
    var gsap = window.gsap;
    var rows = listEl.querySelectorAll('.spa-detail-row');
    if (rows.length) {
      gsap.fromTo(
        rows,
        { y: 14, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.36,
          stagger: { each: 0.028, from: 'start' },
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity,visibility'
        }
      );
    }
    if (addonsBox && !addonsBox.hidden) {
      gsap.fromTo(
        addonsBox,
        { y: 12, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.4,
          delay: 0.1,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity,visibility'
        }
      );
    }
    scheduleRefresh();
  }

  function animatePaneSwap(paneEl) {
    if (!motionEnabled || !window.gsap || !paneEl) return;
    window.gsap.fromTo(
      paneEl,
      { y: 10, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.34,
        ease: 'power2.out',
        overwrite: 'auto',
        clearProps: 'transform,opacity,visibility'
      }
    );
    scheduleRefresh();
  }

  function animateCampaignOpen(backdropEl, dialogEl) {
    if (!motionEnabled || !window.gsap || !dialogEl) return;
    var img = dialogEl.querySelector('.campaign-media img');
    var tl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo(
      dialogEl,
      { y: 22, scale: 0.965, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.48, clearProps: 'transform,opacity' },
      0
    );
    if (img) {
      tl.fromTo(
        img,
        { scale: 1.07 },
        { scale: 1, duration: 0.72, ease: 'power2.out', clearProps: 'transform' },
        0.04
      );
    }
  }

  window.__AAVA_MOTION__ = {
    init: init,
    refresh: scheduleRefresh,
    scrollTo: scrollToTarget,
    animatePhotoSwap: animatePhotoSwap,
    animateGiftTotal: animateGiftTotal,
    flipFilter: flipFilter,
    animateSpaLedger: animateSpaLedger,
    animatePaneSwap: animatePaneSwap,
    animateCampaignOpen: animateCampaignOpen
  };
})();
