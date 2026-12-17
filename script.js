/**
 * CréaSite Pro - Interactions
 * - Header scroll state
 * - Mobile navigation
 * - Smooth in-page navigation
 * - Contact form validation + mailto handoff
 */

(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var toggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('main-nav');
  var form = document.getElementById('contact-form');
  var feedback = document.getElementById('form-feedback');
  var yearEl = document.getElementById('year');

  // Footer year
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Header scroll state
  function syncHeader() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // Mobile menu
  function openNav() {
    if (!nav || !toggle) return;
    nav.classList.add('open');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fermer le menu');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.classList.remove('nav-open');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var isOpen = nav && nav.classList.contains('open');
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });
  }

  // Close menu when clicking a nav link
  if (nav) {
    nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav();
      });
    });
  }

  // Close menu on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeNav();
    }
  });

  // Close menu when clicking outside
  document.addEventListener('click', function (e) {
    if (!nav || !toggle) return;
    if (!nav.classList.contains('open')) return;
    var withinNav = nav.contains(e.target);
    var withinToggle = toggle.contains(e.target);
    if (!withinNav && !withinToggle) {
      closeNav();
    }
  });

  // Reset mobile nav state on resize to desktop
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (window.innerWidth > 760) {
        closeNav();
      }
    }, 100);
  });

  // Smooth scroll with header offset
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 80;
  }

  function scrollToTarget(target) {
    var top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: 'smooth'
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      var target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      scrollToTarget(target);

      // Update hash without jumping
      if (history.pushState) {
        history.pushState(null, '', targetId);
      }
    });
  });

  // Pricing CTA -> preselect offer in the contact form
  document.querySelectorAll('[data-offer]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var offer = btn.getAttribute('data-offer');
      var need = getField('need');
      if (need && offer) {
        need.value = offer;
      }
    });
  });

  // Contact form validation + mailto
  function getField(id) {
    return document.getElementById(id);
  }

  function showError(id, message) {
    var field = getField(id);
    var err = document.getElementById('err-' + id);
    if (field) {
      var wrapper = field.closest('.field');
      if (wrapper) wrapper.classList.add('has-error');
    }
    if (err) {
      err.textContent = message;
      err.classList.add('visible');
    }
  }

  function clearError(id) {
    var field = getField(id);
    var err = document.getElementById('err-' + id);
    if (field) {
      var wrapper = field.closest('.field');
      if (wrapper) wrapper.classList.remove('has-error');
    }
    if (err) {
      err.textContent = '';
      err.classList.remove('visible');
    }
  }

  function clearFeedback() {
    if (!feedback) return;
    feedback.className = 'form-feedback';
    feedback.textContent = '';
  }

  function showFeedback(type, message) {
    if (!feedback) return;
    feedback.className = 'form-feedback ' + type;
    feedback.textContent = message;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function sanitize(value) {
    return String(value || '').trim();
  }

  if (form) {
    // Clear errors on input
    ['name', 'email', 'message'].forEach(function (id) {
      var field = getField(id);
      if (field) {
        field.addEventListener('input', function () {
          clearError(id);
          clearFeedback();
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearFeedback();

      var name = sanitize(getField('name') && getField('name').value);
      var company = sanitize(getField('company') && getField('company').value);
      var email = sanitize(getField('email') && getField('email').value);
      var phone = sanitize(getField('phone') && getField('phone').value);
      var need = getField('need') ? getField('need').value : '';
      var message = sanitize(getField('message') && getField('message').value);

      var ok = true;

      if (name.length < 2) {
        showError('name', 'Veuillez indiquer votre nom.');
        ok = false;
      } else {
        clearError('name');
      }

      if (!email) {
        showError('email', 'Veuillez indiquer votre adresse email.');
        ok = false;
      } else if (!isValidEmail(email)) {
        showError('email', 'Veuillez indiquer une adresse email valide.');
        ok = false;
      } else {
        clearError('email');
      }

      if (message.length < 10) {
        showError('message', 'Veuillez décrire votre besoin (au moins 10 caractères).');
        ok = false;
      } else {
        clearError('message');
      }

      if (!ok) {
        showFeedback('error', 'Merci de corriger les champs indiqués avant d’envoyer.');
        return;
      }

      var needLabels = {
        'essentiel': 'Offre Essentiel (560 € — ~8 h)',
        'complet': 'Offre Complet (1 260 € — ~18 h)',
        'plus': 'Offre Plus (1 960 € — ~28 h)',
        'site-vitrine': 'Création d’un site vitrine',
        'refonte': 'Refonte d’un site existant',
        'devis': 'Demande de devis',
        'autre': 'Autre demande'
      };
      var needLabel = needLabels[need] || need;

      var subject = 'Demande de site web - ' + (company || name);
      var bodyLines = [
        'Bonjour,',
        '',
        'Je vous contacte via votre site web.',
        '',
        'Nom : ' + name,
        'Entreprise : ' + (company || 'Non précisé'),
        'Email : ' + email,
        'Téléphone : ' + (phone || 'Non précisé'),
        'Besoin : ' + needLabel,
        '',
        'Message :',
        message,
        '',
        '---',
        'Envoyé depuis le site CréaSite Pro'
      ];

      var mailto = 'mailto:creationsitesweb@outlook.fr'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(bodyLines.join('\n'));

      showFeedback('success', 'Votre message est prêt. Votre application email va s’ouvrir pour l’envoyer.');

      // Small delay so the user sees the confirmation
      window.setTimeout(function () {
        window.location.href = mailto;
      }, 350);
    });
  }
})();
