/**
 * GTG Perfumes – script.js
 * All interactive features: gallery, radio+cart URL, accordion, stats counter, hamburger
 */

'use strict';

/* ============================================================
   GALLERY
   ============================================================ */
(function initGallery() {
  const mainImg   = document.getElementById('galleryMain');
  const prevBtn   = document.getElementById('galleryPrev');
  const nextBtn   = document.getElementById('galleryNext');
  const dots      = document.querySelectorAll('.gallery__dot');
  const thumbs    = document.querySelectorAll('.gallery__thumb');

  if (!mainImg || !prevBtn || !nextBtn) return;

  // Gallery image sources (replace with real paths once you add assets)
  const images = [
    { src: 'assets/product-main.png',  alt: 'GTG Perfume – Original fragrance' },
    { src: 'assets/thumb-1.png',       alt: 'GTG Perfume variety 1' },
    { src: 'assets/thumb-2.png',       alt: 'GTG Perfume variety 2' },
    { src: 'assets/thumb-3.png',       alt: 'GTG Perfume variety 3' },
    { src: 'assets/thumb-4.png',       alt: 'GTG Perfume variety 4' },
    { src: 'assets/thumb-5.png',       alt: 'GTG Perfume variety 5' },
    { src: 'assets/thumb-6.png',       alt: 'GTG Perfume variety 6' },
    { src: 'assets/thumb-7.png',       alt: 'GTG Perfume variety 7' },
  ];

  let current = 0;
  const DOT_COUNT = Math.min(dots.length, images.length);

  /**
   * Transition to a given index with fade animation.
   * @param {number} index
   */
  function goTo(index) {
    // Clamp index
    current = ((index % images.length) + images.length) % images.length;
    const img = images[current];

    // Fade out
    mainImg.classList.add('fade-out');

    setTimeout(() => {
      mainImg.src = img.src;
      mainImg.alt = img.alt;
      mainImg.classList.remove('fade-out');
    }, 200);

    // Update dots (only for first DOT_COUNT items)
    dots.forEach((dot, i) => {
      const active = i === current % DOT_COUNT;
      dot.classList.toggle('gallery__dot--active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    // Update thumbs
    thumbs.forEach((thumb, i) => {
      const active = i === current;
      thumb.classList.toggle('gallery__thumb--active', active);
    });
  }

  // Arrow buttons
  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Dot navigation – event delegation on parent
  const dotsWrap = document.querySelector('.gallery__dots');
  if (dotsWrap) {
    dotsWrap.addEventListener('click', (e) => {
      const dot = e.target.closest('.gallery__dot');
      if (!dot) return;
      const idx = parseInt(dot.dataset.index, 10);
      if (!isNaN(idx)) goTo(idx);
    });
  }

  // Thumbnail navigation – event delegation on parent
  const thumbsWrap = document.querySelector('.gallery__thumbs');
  if (thumbsWrap) {
    thumbsWrap.addEventListener('click', (e) => {
      const thumb = e.target.closest('.gallery__thumb');
      if (!thumb) return;
      const idx = parseInt(thumb.dataset.index, 10);
      if (!isNaN(idx)) goTo(idx);
    });
  }

  // Keyboard navigation
  document.querySelector('.product__gallery')?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });
})();


/* ============================================================
   ADD TO CART – URL MAP
   Single: fragrance (3) × single = 3 URLs
   Double: fragrance1 (3) × fragrance2 (3) = 9 URLs
   ============================================================ */
(function initCartMapping() {
  const cartBtn         = document.getElementById('addToCartBtn');
  const purchaseInputs  = document.querySelectorAll('input[name="purchaseType"]');

  if (!cartBtn) return;

  // ── URL Maps ──────────────────────────────────────────────────
  const SINGLE_URLS = {
    'original': '#cart?frag=original&type=single',
    'lily':     '#cart?frag=lily&type=single',
    'rose':     '#cart?frag=rose&type=single',
  };

  const DOUBLE_URLS = {
    'original-original': '#cart?frag1=original&frag2=original&type=double',
    'original-lily':     '#cart?frag1=original&frag2=lily&type=double',
    'original-rose':     '#cart?frag1=original&frag2=rose&type=double',
    'lily-original':     '#cart?frag1=lily&frag2=original&type=double',
    'lily-lily':         '#cart?frag1=lily&frag2=lily&type=double',
    'lily-rose':         '#cart?frag1=lily&frag2=rose&type=double',
    'rose-original':     '#cart?frag1=rose&frag2=original&type=double',
    'rose-lily':         '#cart?frag1=rose&frag2=lily&type=double',
    'rose-rose':         '#cart?frag1=rose&frag2=rose&type=double',
  };

  // ── Helpers ───────────────────────────────────────────────────
  function getChecked(name) {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : null;
  }

  function updateCartURL() {
    const purchase = getChecked('purchaseType');

    if (purchase === 'single') {
      const frag = getChecked('fragrance');
      cartBtn.href = SINGLE_URLS[frag] || '#';
      cartBtn.setAttribute('aria-label', `Add to cart – ${frag} fragrance, single subscription`);
    } else {
      const f1 = getChecked('dbl-fragrance1');
      const f2 = getChecked('dbl-fragrance2');
      cartBtn.href = DOUBLE_URLS[`${f1}-${f2}`] || '#';
      cartBtn.setAttribute('aria-label', `Add to cart – ${f1} + ${f2} fragrances, double subscription`);
    }
  }

  /**
   * Wire a fragrance radio group so that clicking updates:
   *  1. The active-label class within its own group only
   *  2. The cart URL
   * @param {string} radioName  – input[name] value
   */
  function wireFragranceGroup(radioName) {
    const inputs = document.querySelectorAll(`input[name="${radioName}"]`);
    inputs.forEach((input) => {
      input.addEventListener('change', () => {
        // Only toggle active class within labels that belong to THIS group
        inputs.forEach((inp) => {
          inp.closest('.fragrance-option').classList.remove('fragrance-option--active');
        });
        input.closest('.fragrance-option').classList.add('fragrance-option--active');
        updateCartURL();
      });
    });
  }

  // Wire all three fragrance groups (single + double's two groups)
  wireFragranceGroup('fragrance');
  wireFragranceGroup('dbl-fragrance1');
  wireFragranceGroup('dbl-fragrance2');

  // Purchase type toggle → update cart URL
  purchaseInputs.forEach((input) => {
    input.addEventListener('change', updateCartURL);
  });

  // Init on load
  updateCartURL();
})();


/* ============================================================
   ADD TO CART – CLICK FEEDBACK
   Shows "✓ Item added to cart" on button click for 2.5s
   ============================================================ */
(function initCartFeedback() {
  const cartBtn = document.getElementById('addToCartBtn');
  if (!cartBtn) return;

  cartBtn.addEventListener('click', (e) => {
    e.preventDefault(); // prevent navigation during feedback

    if (cartBtn.classList.contains('cart-feedback--active')) return; // debounce

    const original = cartBtn.textContent.trim();
    cartBtn.textContent = '✓ Item added to cart';
    cartBtn.classList.add('cart-feedback--active');
    cartBtn.style.background = '#2d6a4f';

    setTimeout(() => {
      cartBtn.textContent = original;
      cartBtn.style.background = '';
      cartBtn.classList.remove('cart-feedback--active');
    }, 2500);
  });
})();


/* ============================================================
   SUBSCRIPTION ACCORDION (Product section)
   Single ↔ Double – only one open at a time
   ============================================================ */
(function initSubscriptionAccordion() {
  const subSingle      = document.getElementById('subSingle');
  const subDouble      = document.getElementById('subDouble');
  const radioSingle    = document.getElementById('subRadioSingle');
  const radioDouble    = document.getElementById('subRadioDouble');

  if (!subSingle || !subDouble) return;

  function openSub(el, radio) {
    el.classList.add('subscription--active');
    el.setAttribute('aria-expanded', 'true');
    if (radio) radio.checked = true;
  }

  function closeSub(el) {
    el.classList.remove('subscription--active');
    el.setAttribute('aria-expanded', 'false');
  }

  function handleSubClick(target) {
    if (target === 'single') {
      openSub(subSingle, radioSingle);
      closeSub(subDouble);
    } else {
      openSub(subDouble, radioDouble);
      closeSub(subSingle);
    }
  }

  // Clicking anywhere on single sub header
  subSingle.querySelector('.subscription__header').addEventListener('click', () => handleSubClick('single'));
  subDouble.querySelector('.subscription__header').addEventListener('click', () => handleSubClick('double'));

  // Keyboard accessibility
  [subSingle, subDouble].forEach((sub) => {
    sub.querySelector('.subscription__header').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        sub.querySelector('.subscription__header').click();
      }
    });
  });
})();


/* ============================================================
   COLLECTION ACCORDION
   One section open at a time
   ============================================================ */
(function initCollectionAccordion() {
  const items = document.querySelectorAll('.accordion__item');

  if (!items.length) return;

  function openItem(item) {
    item.classList.add('accordion__item--open');
    const header = item.querySelector('.accordion__header');
    const body   = item.querySelector('.accordion__body');
    const icon   = item.querySelector('.accordion__icon');
    if (header) header.setAttribute('aria-expanded', 'true');
    if (body)   body.removeAttribute('hidden');
    if (icon)   icon.textContent = '−';
  }

  function closeItem(item) {
    item.classList.remove('accordion__item--open');
    const header = item.querySelector('.accordion__header');
    const body   = item.querySelector('.accordion__body');
    const icon   = item.querySelector('.accordion__icon');
    if (header) header.setAttribute('aria-expanded', 'false');
    if (body)   body.setAttribute('hidden', '');
    if (icon)   icon.textContent = '+';
  }

  // Event delegation on accordion container
  const accordionRoot = document.querySelector('.accordion');
  if (!accordionRoot) return;

  accordionRoot.addEventListener('click', (e) => {
    const header = e.target.closest('.accordion__header');
    if (!header) return;

    const item     = header.closest('.accordion__item');
    const isOpen   = item.classList.contains('accordion__item--open');

    // Close all
    items.forEach(closeItem);

    // If was closed, open it
    if (!isOpen) openItem(item);
  });

  // Keyboard support
  accordionRoot.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const header = e.target.closest('.accordion__header');
      if (header) {
        e.preventDefault();
        header.click();
      }
    }
  });
})();


/* ============================================================
   STATS COUNTER – IntersectionObserver
   Animates 0 → target% when section scrolls into view
   ============================================================ */
(function initStatsCounter() {
  const statsSection = document.getElementById('stats');
  const statNums     = document.querySelectorAll('.stats__num[data-target]');

  if (!statsSection || !statNums.length) return;

  let animated = false;

  /**
   * Animate a single counter element from 0 to target.
   * @param {Element} el
   * @param {number}  target
   * @param {number}  duration  ms
   */
  function animateCounter(el, target, duration = 1800) {
    const start      = performance.now();
    const startVal   = 0;

    function step(timestamp) {
      const elapsed  = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const value    = Math.round(startVal + (target - startVal) * eased);

      el.textContent = value + '%';

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + '%';
      }
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          statNums.forEach((el) => {
            const target = parseInt(el.dataset.target, 10);
            if (!isNaN(target)) animateCounter(el, target);
          });
          observer.disconnect();
        }
      });
    },
    { threshold: 0.4 }
  );

  observer.observe(statsSection);
})();


/* ============================================================
   HAMBURGER / MOBILE MENU
   ============================================================ */
(function initHamburger() {
  const hamburger = document.querySelector('.navbar__hamburger');
  const mobileNav = document.getElementById('mobile-nav');

  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle('nav-open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileNav.setAttribute('aria-hidden', String(!isOpen));

    // Prevent body scroll when nav is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close nav when a link is clicked
  mobileNav.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' || e.target.classList.contains('btn')) {
      document.body.classList.remove('nav-open');
      document.body.style.overflow = '';
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.setAttribute('aria-hidden', 'true');
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      document.body.classList.remove('nav-open');
      document.body.style.overflow = '';
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.setAttribute('aria-hidden', 'true');
      hamburger.focus();
    }
  });
})();


/* ============================================================
   NEWSLETTER FORM
   ============================================================ */
(function initNewsletter() {
  const form = document.querySelector('.footer__form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('.footer__email-input');
    if (input && input.value) {
      const btn = form.querySelector('.footer__subscribe-btn');
      const original = btn.textContent;
      btn.textContent = '✓ Subscribed!';
      btn.style.background = '#2d6a4f';
      input.value = '';
      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
      }, 3000);
    }
  });
})();


/* ============================================================
   SMOOTH SCROLL – anchor links with offset for sticky navbar
   ============================================================ */
(function initSmoothScroll() {
  const NAVBAR_H = 68;

  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;

    const target = document.querySelector(hash);
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - NAVBAR_H - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();


/* ============================================================
   SCROLL REVEAL – subtle fade-in for sections
   ============================================================ */
(function initScrollReveal() {
  const sections = document.querySelectorAll('.product, .collection, .comparison, .cta');

  if (!sections.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in-up');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  sections.forEach((s) => {
    s.style.opacity = '0';
    s.style.transform = 'translateY(20px)';
    s.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    observer.observe(s);
  });

  // Once intersection fires, the class sets opacity:1 via keyframe
  // So we override the inline style when section becomes visible
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
  );

  sections.forEach((s) => revealObserver.observe(s));
})();
