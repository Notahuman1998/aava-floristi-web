/* Aava Floristi & Spa — Nordic Evening Conservatory GSAP Motion System (v4)
 * Official GSAP 3.13 + ScrollTrigger + Flip + ScrollToPlugin choreography:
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

  function setupHeroOpening(isDesktop) {
    var gsap = window.gsap;
    var isNails = document.body && document.body.getAttribute('data-page') === 'nails';

    if (isNails) {
      var nailsHero = document.querySelector('.lookbook-hero');
      if (!nailsHero) return;
      var nBack = nailsHero.querySelector('.lookbook-back-link');
      var nTitle = nailsHero.querySelector('.hero-display-title');
      var nLead = nailsHero.querySelector('.hero-lead');
      var nActions = nailsHero.querySelectorAll('.lookbook-hero-actions .btn');
      var nFrame = nailsHero.querySelector('.lookbook-hero-frame');
      var nImg = nFrame ? nFrame.querySelector('img') : null;

      var nTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      nTl.addLabel('intro', 0);
      if (nBack) nTl.from(nBack, { y: 12, autoAlpha: 0, duration: 0.45, clearProps: 'transform,opacity,visibility' }, 'intro');
      if (nTitle) nTl.from(nTitle, { y: 26, autoAlpha: 0, duration: 0.72, clearProps: 'transform,opacity,visibility' }, 'intro+=0.06');
      if (nLead) nTl.from(nLead, { y: 18, autoAlpha: 0, duration: 0.62, clearProps: 'transform,opacity,visibility' }, 'intro+=0.16');
      if (nActions.length) {
        nTl.from(nActions, {
          y: 16,
          autoAlpha: 0,
          duration: 0.5,
          stagger: 0.07,
          clearProps: 'transform,opacity,visibility'
        }, 'intro+=0.24');
      }
      if (nFrame) {
        nTl.from(nFrame, {
          clipPath: 'inset(7% 0% 0% 0% round 8px)',
          y: 20,
          autoAlpha: 0,
          duration: 0.85,
          clearProps: 'transform,opacity,visibility,clipPath'
        }, 'intro+=0.12');
      }
      if (nImg) {
        nTl.from(nImg, {
          scale: 1.09,
          duration: 1.05,
          ease: 'power2.out',
          clearProps: 'transform'
        }, 'intro+=0.12');
      }
      return;
    }

    var hero = document.querySelector('.conservatory-hero');
    if (!hero) return;

    var title = hero.querySelector('.hero-display-title');
    var lead = hero.querySelector('.hero-lead');
    var pocket = hero.querySelector('#gift-pocket');
    var tabs = hero.querySelectorAll('#folio-tabs .folio-tab-btn');
    var mainPlate = hero.querySelector('.hero-plate-main');
    var mainImg = mainPlate ? mainPlate.querySelector('img') : null;
    var insetPlate = hero.querySelector('.hero-plate-inset');
    var priceItems = hero.querySelectorAll('#hero-price-list .hero-price-item');

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.addLabel('opening', 0);

    if (title) {
      tl.from(title, {
        y: 28,
        autoAlpha: 0,
        duration: 0.78,
        clearProps: 'transform,opacity,visibility'
      }, 'opening');
    }

    if (lead) {
      tl.from(lead, {
        y: 18,
        autoAlpha: 0,
        duration: 0.64,
        clearProps: 'transform,opacity,visibility'
      }, 'opening+=0.12');
    }

    if (pocket) {
      tl.from(pocket, {
        y: 24,
        scale: 0.985,
        autoAlpha: 0,
        duration: 0.72,
        clearProps: 'transform,opacity,visibility'
      }, 'opening+=0.22');
    }

    tl.addLabel('stage', 'opening+=0.08');

    if (tabs.length) {
      tl.from(tabs, {
        y: 10,
        autoAlpha: 0,
        duration: 0.42,
        stagger: 0.055,
        clearProps: 'transform,opacity,visibility'
      }, 'stage');
    }

    if (mainPlate) {
      tl.from(mainPlate, {
        clipPath: 'inset(7% 0% 0% 0% round 8px)',
        y: 18,
        autoAlpha: 0,
        duration: 0.88,
        clearProps: 'opacity,visibility,clipPath'
      }, 'stage+=0.06');
    }

    if (mainImg) {
      tl.from(mainImg, {
        scale: 1.09,
        duration: 1.1,
        ease: 'power2.out',
        clearProps: 'transform'
      }, 'stage+=0.06');
    }

    if (insetPlate) {
      tl.from(insetPlate, {
        y: isDesktop ? 42 : 24,
        autoAlpha: 0,
        duration: 0.82,
        clearProps: 'opacity,visibility'
      }, 'stage+=0.22');
    }

    if (priceItems.length) {
      tl.addLabel('strip', 'opening+=0.42');
      tl.from(priceItems, {
        y: 12,
        autoAlpha: 0,
        duration: 0.46,
        stagger: 0.05,
        clearProps: 'transform,opacity,visibility'
      }, 'strip');
    }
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

    // 3. Top-to-Bottom Section Headings
    gsap.utils.toArray('.folio-section .section-heading-row, #nail-menu .spa-detail-ledger-head').forEach(function (heading) {
      gsap.from(heading, {
        y: 22,
        autoAlpha: 0,
        duration: 0.68,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: heading,
          start: 'top 88%',
          once: true
        }
      });
    });

    // 4. Batched Floral Catalog Plates (index.html)
    var flowerCards = gsap.utils.toArray('#flower-grid .catalog-plate');
    if (flowerCards.length) {
      gsap.set(flowerCards, { y: 26, autoAlpha: 0 });
      ScrollTrigger.batch(flowerCards, {
        interval: 0.08,
        batchMax: 4,
        start: 'top 90%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 0.66,
            stagger: 0.075,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'transform,opacity,visibility'
          });
        }
      });
    }

    // 5. Batched Nail Lookbook Plates (nails.html)
    var nailCards = gsap.utils.toArray('#nail-gallery-grid .nail-plate');
    if (nailCards.length) {
      gsap.set(nailCards, { y: 26, autoAlpha: 0 });
      ScrollTrigger.batch(nailCards, {
        interval: 0.08,
        batchMax: 4,
        start: 'top 90%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 0.62,
            stagger: 0.065,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'transform,opacity,visibility'
          });
        }
      });
    }

    // 6. Stitched Custom Order / Gift Bridge Strips
    gsap.utils.toArray('.custom-order-strip').forEach(function (strip) {
      gsap.from(strip, {
        y: 22,
        autoAlpha: 0,
        duration: 0.66,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: strip,
          start: 'top 90%',
          once: true
        }
      });
    });

    // 7. Spa Sanctuary Visuals & Ritual Cards
    var spaRoom = document.querySelector('.spa-room-figure');
    if (spaRoom) {
      gsap.from(spaRoom, {
        y: 24,
        autoAlpha: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: spaRoom,
          start: 'top 88%',
          once: true
        }
      });
    }

    var teaserThumbs = gsap.utils.toArray('#spa-lookbook-teaser .lookbook-teaser-thumb');
    if (teaserThumbs.length) {
      gsap.from(teaserThumbs, {
        y: 18,
        autoAlpha: 0,
        duration: 0.56,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: '.lookbook-teaser-card',
          start: 'top 88%',
          once: true
        }
      });
    }

    var ritualCards = gsap.utils.toArray('.ritual-card');
    if (ritualCards.length) {
      gsap.set(ritualCards, { y: 20, autoAlpha: 0 });
      ScrollTrigger.batch(ritualCards, {
        start: 'top 90%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 0.58,
            stagger: 0.08,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'transform,opacity,visibility'
          });
        }
      });
    }

    // 8. Story Panorama Frame Reveal + Subtle Window Parallax (#about)
    var storyFrame = document.querySelector('#about .story-frame');
    var storyImg = storyFrame ? storyFrame.querySelector('img') : null;
    if (storyFrame && storyImg) {
      gsap.from(storyFrame, {
        y: 26,
        autoAlpha: 0,
        duration: 0.78,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: storyFrame,
          start: 'top 88%',
          once: true
        }
      });

      if (isDesktop) {
        gsap.fromTo(storyImg,
          { yPercent: -6, scale: 1.1 },
          {
            yPercent: 6,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: storyFrame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      }
    }

    var storyGrid = document.querySelector('#about .story-grid');
    if (storyGrid) {
      gsap.from(storyGrid.children, {
        y: 22,
        autoAlpha: 0,
        duration: 0.68,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: {
          trigger: storyGrid,
          start: 'top 88%',
          once: true
        }
      });
    }

    // 9. Visit Ledger & Linen-Ivory Booking Panel (#visit)
    var visitGrid = document.querySelector('#visit .visit-grid');
    if (visitGrid) {
      var visitBlocks = visitGrid.querySelectorAll('.visit-block, .review-colophon');
      var reqPanel = visitGrid.querySelector('.request-panel');
      if (visitBlocks.length) {
        gsap.from(visitBlocks, {
          y: 20,
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: visitGrid,
            start: 'top 88%',
            once: true
          }
        });
      }
      if (reqPanel) {
        gsap.from(reqPanel, {
          y: 28,
          scale: 0.99,
          autoAlpha: 0,
          duration: 0.74,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: reqPanel,
            start: 'top 88%',
            once: true
          }
        });
      }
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

    if (isEditModeActive() || prefersReducedMotion()) {
      motionEnabled = false;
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
