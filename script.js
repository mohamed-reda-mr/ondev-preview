/* ==========================================================================
   OnDev — site behaviour
   No libraries. Everything below is a progressive enhancement: with JS off the
   page still shows all content, the FAQ is fully open and nothing is hidden.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------------------------------------------------------------
     BRAND — the only place the name lives in code.
     `name`      plain-text name: page title, meta, copyright.
     `wordmark`  the logo lockup, split so the first part can carry the
                 heavier weight and the second the lighter one. Change both
                 lines and every occurrence on the page updates.
     --------------------------------------------------------------- */
  var BRAND = {
    name: 'OnDev',
    wordmark: [
      ['On', 'wm-a'],
      ['Dev', 'wm-b']
    ]
  };

  var CONTACT_EMAIL = 'mohamedreda.support@gmail.com';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- brand swap ---------- */
  var plainBrands = document.querySelectorAll('[data-brand]');
  for (var b = 0; b < plainBrands.length; b++) {
    plainBrands[b].textContent = BRAND.name;
  }

  var wordmarks = document.querySelectorAll('[data-brand-wordmark]');
  for (var w = 0; w < wordmarks.length; w++) {
    var lockup = wordmarks[w];
    lockup.textContent = '';
    for (var p = 0; p < BRAND.wordmark.length; p++) {
      var part = document.createElement('span');
      part.className = BRAND.wordmark[p][1];
      part.textContent = BRAND.wordmark[p][0];
      lockup.appendChild(part);
    }
    var dot = document.createElement('i');
    dot.className = 'wm-dot';
    dot.setAttribute('aria-hidden', 'true');
    lockup.appendChild(dot);
  }

  document.title = document.title.replace('OnDev', BRAND.name);
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', metaDesc.getAttribute('content').replace('OnDev', BRAND.name));
  }

  /* ---------- sticky nav state ---------- */
  var nav = document.getElementById('nav');
  if (nav) {
    var navTick = false;
    var syncNav = function () {
      nav.classList.toggle('is-scrolled', window.scrollY > 6);
      navTick = false;
    };
    window.addEventListener('scroll', function () {
      if (!navTick) {
        navTick = true;
        window.requestAnimationFrame(syncNav);
      }
    }, { passive: true });
    syncNav();
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var menuPanel = document.getElementById('menuPanel');
  var menuCloseTimer = null;

  function setMenu(open) {
    if (!menuBtn || !menuPanel) return;
    window.clearTimeout(menuCloseTimer);

    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (nav) nav.classList.toggle('is-open', open);

    if (open) {
      menuPanel.hidden = false;
      window.requestAnimationFrame(function () {
        menuPanel.classList.add('is-open');
      });
    } else {
      menuPanel.classList.remove('is-open');
      menuCloseTimer = window.setTimeout(function () {
        if (menuBtn.getAttribute('aria-expanded') === 'false') menuPanel.hidden = true;
      }, 340);
    }
  }

  if (menuBtn && menuPanel) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    menuPanel.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a') : null;
      if (link) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  /* ---------- scroll reveals ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');

  function showAll() {
    for (var i = 0; i < revealEls.length; i++) revealEls[i].classList.add('is-in');
  }

  if (!('IntersectionObserver' in window) || reduceMotion) {
    showAll();
  } else if (revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-in');
          revealObserver.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });

    for (var r = 0; r < revealEls.length; r++) revealObserver.observe(revealEls[r]);

    /* safety net: if the observer never fired (odd browser, odd layout),
       show everything rather than leaving the page blank. */
    window.setTimeout(function () {
      if (!document.querySelector('[data-reveal].is-in')) showAll();
    }, 2600);
  }

  /* ---------- hero glow parallax (transform only) ---------- */
  var glow = document.getElementById('heroGlow');
  if (glow && !reduceMotion) {
    var glowTick = false;
    var moveGlow = function () {
      var y = window.scrollY;
      glow.style.transform = 'translate3d(0,' + Math.round(y * 0.12) + 'px,0)';
      glowTick = false;
    };
    window.addEventListener('scroll', function () {
      if (!glowTick) {
        glowTick = true;
        window.requestAnimationFrame(moveGlow);
      }
    }, { passive: true });
  }

  /* ---------- FAQ accordion: one open at a time ---------- */
  var faqList = document.getElementById('faqList');
  if (faqList) {
    var faqItems = faqList.querySelectorAll('.faq-item');

    var setFaqOpen = function (item, open) {
      var btn = item.querySelector('.faq-q');
      item.classList.toggle('is-closed', !open);
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    var closeFaq = function (except) {
      for (var f = 0; f < faqItems.length; f++) {
        if (faqItems[f] !== except) setFaqOpen(faqItems[f], false);
      }
    };

    /* all closed at first; with JS off every answer stays visible */
    closeFaq(null);

    /* one delegated handler for the whole list: a single tap can only ever run
       this once, so nothing can toggle twice or touch a sibling item */
    faqList.addEventListener('click', function (e) {
      var target = e.target;
      var button = target && target.closest ? target.closest('.faq-q') : null;
      if (!button || !faqList.contains(button)) return;
      e.preventDefault();

      var item = button.closest('.faq-item');
      if (!item) return;

      /* read the live state, so the indicator can never desync */
      if (button.getAttribute('aria-expanded') === 'true') {
        setFaqOpen(item, false);
      } else {
        closeFaq(item);
        setFaqOpen(item, true);
      }
    });
  }

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    var copyLabel = document.getElementById('copyLabel');
    var copyReset = null;

    var reportCopy = function (ok) {
      if (!copyLabel) return;
      copyLabel.textContent = ok ? 'Copied' : 'Press and hold';
      copyBtn.classList.toggle('is-copied', ok);
      window.clearTimeout(copyReset);
      copyReset = window.setTimeout(function () {
        copyLabel.textContent = 'Copy';
        copyBtn.classList.remove('is-copied');
      }, 2400);
    };

    var legacyCopy = function () {
      var field = document.createElement('textarea');
      field.value = CONTACT_EMAIL;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '0';
      field.style.left = '0';
      field.style.width = '1px';
      field.style.height = '1px';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.focus();
      field.select();
      field.setSelectionRange(0, CONTACT_EMAIL.length);
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(field);
      reportCopy(ok);
    };

    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
        navigator.clipboard.writeText(CONTACT_EMAIL).then(function () {
          reportCopy(true);
        }, legacyCopy);
      } else {
        legacyCopy();
      }
    });
  }

  /* ---------- contact form: mailto, no backend ---------- */
  var form = document.getElementById('contactForm');
  if (form) {
    var formStatus = document.getElementById('formStatus');

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      if (form.reportValidity && !form.reportValidity()) return;

      var name = (form.elements.name.value || '').trim();
      var from = (form.elements.email.value || '').trim();
      var message = (form.elements.message.value || '').trim();

      var subject = 'Project enquiry from ' + (name || 'the website');
      var body = message + '\n\n---\n' + name + '\n' + from;

      window.location.href = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      if (formStatus) formStatus.textContent = 'Opening your mail app…';
    });
  }

  /* ---------- year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
