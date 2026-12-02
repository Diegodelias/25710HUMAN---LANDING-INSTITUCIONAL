import '@fortawesome/fontawesome-free/css/all.min.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Hero Human — Pure Vanilla JS + GSAP Section-by-Section Choreography
 * Inspired by Efor demo-06 (fadeInDown, staggered fadeInUp 150ms cadence,
 * slideInUp panels, zoomIn portraits, jet-timeline progress & scroll parallax).
 */

const WHATSAPP_NUMBER = '5491100000000';
const CONTACT_EMAIL = 'hola@herohuman.com.ar';

const state = {
  activeView: 'landing', // 'landing' | 'procesos'
  selectedService: '',
  procesosTriggers: [],
  activeScrollTween: null,
  syncCarouselAutoplay: null,
};

const PAGE_TITLES = {
  landing: 'Hero Human — Equipos y liderazgo que rinden sin desgastarse',
  procesos: 'Mejora de procesos · junto a Kaizen2B — Hero Human',
};

/* ==========================================================================
   DOM References
   ========================================================================== */
const header = document.getElementById('site-header');
const scrollProgress = document.getElementById('scroll-progress');
const viewLanding = document.getElementById('view-landing');
const viewProcesos = document.getElementById('view-procesos');

const mobileDrawer = document.getElementById('mobile-drawer');
const mobileOpenBtn = document.getElementById('mobile-menu-open');
const mobileCloseBtn = document.getElementById('mobile-menu-close');
const mobileBackdrop = document.getElementById('mobile-drawer-backdrop');

const serviceChipWrap = document.getElementById('service-chip-wrap');
const serviceChipBtn = document.getElementById('service-chip-btn');
const serviceChipLabel = document.getElementById('service-chip-label');
const fieldServicio = document.getElementById('field-servicio');
const whatsappDirectLink = document.getElementById('whatsapp-direct-link');
const emailDirectLink = document.getElementById('email-direct-link');

const contactForm = document.getElementById('contact-form');
const contactSubmitBtn = document.getElementById('contact-submit');
const contactSubmitText = document.getElementById('contact-submit-text');
const formFeedback = document.getElementById('form-feedback');

const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
const mobileNavLinks = Array.from(document.querySelectorAll('[data-mobile-nav-link]'));

/* ==========================================================================
   Direct Contact Link Prefill + Dismissible Service Chip
   ========================================================================== */
function buildContactUrls(serviceName) {
  let waText = 'Hola Hero Human, te escribo desde la web. Quiero conversar sobre un equipo.';
  let mailSubject = 'Consulta desde la web';
  let mailBody = 'Hola Hero Human,\n\nQuiero conversar sobre un equipo.';

  if (serviceName === 'Mejora de procesos') {
    waText =
      'Hola Hero Human, te escribo desde la web. Quiero consultar por Mejora de procesos junto a Kaizen2B.';
    mailSubject = 'Consulta sobre Mejora de procesos';
    mailBody =
      'Hola Hero Human,\n\nQuiero consultar por Mejora de procesos junto a Kaizen2B.';
  } else if (serviceName) {
    waText = `Hola Hero Human, te escribo desde la web. Quiero consultar por ${serviceName}.`;
    mailSubject = `Consulta sobre ${serviceName}`;
    mailBody = `Hola Hero Human,\n\nQuiero consultar por ${serviceName}.`;
  }

  return {
    waUrl: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`,
    mailUrl: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`,
  };
}

function setSelectedService(serviceName) {
  state.selectedService = serviceName || '';
  if (fieldServicio) {
    fieldServicio.value = state.selectedService;
  }

  const { waUrl, mailUrl } = buildContactUrls(state.selectedService);
  if (whatsappDirectLink) whatsappDirectLink.setAttribute('href', waUrl);
  if (emailDirectLink) emailDirectLink.setAttribute('href', mailUrl);

  if (serviceChipWrap && serviceChipLabel) {
    if (state.selectedService) {
      serviceChipLabel.textContent = state.selectedService;
      serviceChipWrap.classList.remove('hidden');
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gsap.fromTo(
        serviceChipWrap,
        prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 },
        {
          opacity: 1,
          y: 0,
          duration: prefersReduced ? 0.16 : 0.26,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        }
      );
    } else {
      serviceChipWrap.classList.add('hidden');
      serviceChipLabel.textContent = '';
    }
  }
}

/* ==========================================================================
   Mobile Navigation Drawer (< 768px · Scroll-safe, Focus-trapped, Resize-safe)
   ========================================================================== */
function getDrawerFocusable() {
  if (!mobileDrawer) return [];
  return Array.from(
    mobileDrawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
  );
}

function openMobileDrawer() {
  if (!mobileDrawer || !mobileOpenBtn) return;
  mobileDrawer.setAttribute('aria-hidden', 'false');
  mobileOpenBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    if (mobileCloseBtn) mobileCloseBtn.focus({ preventScroll: true });
  });
}

function closeMobileDrawer(options = {}) {
  const { restoreFocus = false } = options;
  if (!mobileDrawer || !mobileOpenBtn) return;
  const wasOpen = mobileDrawer.getAttribute('aria-hidden') === 'false';
  mobileDrawer.setAttribute('aria-hidden', 'true');
  mobileOpenBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
  if (wasOpen && restoreFocus) {
    mobileOpenBtn.focus({ preventScroll: true });
  }
}

if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', openMobileDrawer);
if (mobileCloseBtn) {
  mobileCloseBtn.addEventListener('click', () => closeMobileDrawer({ restoreFocus: true }));
}
if (mobileBackdrop) {
  mobileBackdrop.addEventListener('click', () => closeMobileDrawer({ restoreFocus: true }));
}

window.addEventListener('keydown', (event) => {
  if (mobileDrawer?.getAttribute('aria-hidden') !== 'false') return;
  if (event.key === 'Escape') {
    closeMobileDrawer({ restoreFocus: true });
    return;
  }
  if (event.key === 'Tab') {
    const focusable = getDrawerFocusable();
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// Auto-close mobile drawer when rotating/resizing into tablet/desktop layout
window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => {
  if (e.matches && mobileDrawer?.getAttribute('aria-hidden') === 'false') {
    closeMobileDrawer();
  }
});

/* ==========================================================================
   GSAP Smooth Section-to-Section Scrolling (Interruptible on user input)
   ========================================================================== */
function cancelSmoothScroll() {
  if (state.activeScrollTween) {
    state.activeScrollTween.kill();
    state.activeScrollTween = null;
  }
}

window.addEventListener('wheel', cancelSmoothScroll, { passive: true });
window.addEventListener('touchstart', cancelSmoothScroll, { passive: true });
window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
    cancelSmoothScroll();
  }
});

function smoothScrollToY(targetY) {
  cancelSmoothScroll();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clampedY = Math.max(0, targetY);

  if (prefersReduced) {
    window.scrollTo({ top: clampedY, behavior: 'auto' });
    return;
  }

  const scrollProxy = { y: window.scrollY || window.pageYOffset };
  const distance = Math.abs(clampedY - scrollProxy.y);
  const duration = Math.min(1.05, Math.max(0.55, distance / 1800));

  state.activeScrollTween = gsap.to(scrollProxy, {
    y: clampedY,
    duration,
    ease: 'power3.inOut',
    onUpdate: () => window.scrollTo(0, scrollProxy.y),
    onComplete: () => {
      state.activeScrollTween = null;
    },
  });
}

function setActiveNav(sectionId) {
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute('data-nav-link') === sectionId;
    link.classList.toggle('is-active', isMatch);
    if (isMatch) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  mobileNavLinks.forEach((link) => {
    const isMatch = link.getAttribute('data-mobile-nav-link') === sectionId;
    link.classList.toggle('is-active', isMatch);
    if (isMatch) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function scrollToSection(sectionId) {
  if (!sectionId || sectionId === 'inicio') {
    smoothScrollToY(0);
    return;
  }
  const target = document.getElementById(sectionId);
  if (!target) {
    smoothScrollToY(0);
    return;
  }
  const headerOffset = header ? header.offsetHeight + 8 : 78;
  const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
  smoothScrollToY(targetTop);
}

/* ==========================================================================
   View Router · Landing ↔ Mejora de procesos (GSAP Transition)
   ========================================================================== */
function clearProcesosScrollTriggers() {
  state.procesosTriggers.forEach((st) => st.kill());
  state.procesosTriggers = [];
}

function initProcesosScrollChoreography() {
  clearProcesosScrollTriggers();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  gsap.fromTo(
    '.procesos-enter',
    { opacity: 0, y: 16 },
    {
      opacity: 1,
      y: 0,
      duration: 0.48,
      stagger: { each: 0.05, amount: 0.18 },
      ease: 'expo.out',
      clearProps: 'opacity,transform',
    }
  );

  document.querySelectorAll('[data-procesos-section]').forEach((section) => {
    const animItems = Array.from(section.querySelectorAll('[data-p-anim]'));
    const rules = Array.from(section.querySelectorAll('[data-p-rule]'));

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 82%',
        once: true,
      },
    });

    if (tl.scrollTrigger) state.procesosTriggers.push(tl.scrollTrigger);

    animItems.forEach((el) => {
      const kind = el.getAttribute('data-p-anim');
      const delay = Math.min(0.28, parseFloat(el.getAttribute('data-delay') || '0') * 0.7);
      const fromVars =
        kind === 'slide-up'
          ? { opacity: 0, y: 26, scale: 0.985 }
          : { opacity: 0, y: 20 };

      tl.fromTo(
        el,
        fromVars,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.56,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        },
        delay
      );
    });

    if (rules.length) {
      tl.fromTo(
        rules,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.52,
          stagger: { each: 0.06, amount: 0.2 },
          ease: 'expo.out',
          clearProps: 'transform',
        },
        0.12
      );
    }
  });

  ScrollTrigger.refresh();
}

function showView(nextView, options = {}) {
  const { targetSection = '', updateHash = true } = options;
  closeMobileDrawer();

  if (nextView === state.activeView) {
    if (nextView === 'landing' && targetSection) {
      scrollToSection(targetSection);
    } else if (nextView === 'procesos') {
      smoothScrollToY(0);
    }
    return;
  }

  const outgoing = state.activeView === 'landing' ? viewLanding : viewProcesos;
  const incoming = nextView === 'landing' ? viewLanding : viewProcesos;
  if (!outgoing || !incoming) return;

  state.activeView = nextView;

  if (updateHash) {
    const nextHash =
      nextView === 'procesos'
        ? '#mejora-de-procesos'
        : targetSection
          ? `#${targetSection}`
          : '#inicio';
    if (window.location.hash !== nextHash) {
      history.pushState(null, '', nextHash);
    }
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const swapViews = () => {
    outgoing.hidden = true;
    incoming.hidden = false;
    document.title = PAGE_TITLES[nextView] || PAGE_TITLES.landing;
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (nextView === 'procesos') {
      setActiveNav('servicios');
      initProcesosScrollChoreography();
      const incomingHeading = incoming.querySelector('h1');
      if (incomingHeading) {
        incomingHeading.setAttribute('tabindex', '-1');
        incomingHeading.focus({ preventScroll: true });
      }
    } else {
      clearProcesosScrollTriggers();
      ScrollTrigger.refresh();
      if (targetSection) {
        requestAnimationFrame(() => scrollToSection(targetSection));
      } else {
        const incomingHeading = incoming.querySelector('h1');
        if (incomingHeading) {
          incomingHeading.setAttribute('tabindex', '-1');
          incomingHeading.focus({ preventScroll: true });
        }
      }
    }

    if (!prefersReduced) {
      gsap.fromTo(
        incoming,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
          onComplete: () => {
            ScrollTrigger.refresh();
            if (state.syncCarouselAutoplay) state.syncCarouselAutoplay();
          },
        }
      );
    } else if (state.syncCarouselAutoplay) {
      state.syncCarouselAutoplay();
    }
  };

  if (state.syncCarouselAutoplay) state.syncCarouselAutoplay();

  if (prefersReduced) {
    swapViews();
  } else {
    gsap.to(outgoing, {
      opacity: 0,
      y: -8,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        gsap.set(outgoing, { clearProps: 'opacity,transform' });
        swapViews();
      },
    });
  }
}

/* ==========================================================================
   Navigation & Service CTA Event Delegation
   ========================================================================== */
document.querySelectorAll('[data-open-procesos]').forEach((el) => {
  el.addEventListener('click', (event) => {
    event.preventDefault();
    showView('procesos');
  });
});

document.querySelectorAll('[data-route-landing]').forEach((el) => {
  el.addEventListener('click', (event) => {
    event.preventDefault();
    showView('landing', { targetSection: 'inicio' });
  });
});

document
  .querySelectorAll('[data-nav-link], [data-footer-link], [data-mobile-link], [data-nav-link-scroll]')
  .forEach((el) => {
    el.addEventListener('click', (event) => {
      const href = el.getAttribute('href') || '';
      if (!href.startsWith('#') || el.hasAttribute('data-open-procesos')) return;
      event.preventDefault();
      const sectionId = href.slice(1);
      showView('landing', { targetSection: sectionId });
    });
  });

document.querySelectorAll('[data-go-contact]').forEach((el) => {
  el.addEventListener('click', (event) => {
    event.preventDefault();
    showView('landing', { targetSection: 'contacto' });
  });
});

document.querySelectorAll('[data-select-service]').forEach((el) => {
  el.addEventListener('click', (event) => {
    event.preventDefault();
    const service = el.getAttribute('data-select-service') || '';
    setSelectedService(service);
    showView('landing', { targetSection: 'contacto' });
    // Avoid auto-opening the mobile software keyboard over direct contact options on touch devices
    if (window.matchMedia('(pointer: fine)').matches) {
      setTimeout(() => {
        const firstInput = document.getElementById('field-nombre');
        if (firstInput) firstInput.focus({ preventScroll: true });
      }, 850);
    }
  });
});

if (serviceChipBtn) {
  serviceChipBtn.addEventListener('click', () => {
    setSelectedService('');
  });
}

document.querySelectorAll('[data-scroll-top]').forEach((btn) => {
  btn.addEventListener('click', () => {
    smoothScrollToY(0);
  });
});

window.addEventListener('popstate', () => {
  const hash = window.location.hash;
  if (hash === '#mejora-de-procesos') {
    showView('procesos', { updateHash: false });
  } else {
    const targetSection = hash ? hash.slice(1) : 'inicio';
    showView('landing', { targetSection, updateHash: false });
  }
});

/* ==========================================================================
   RF-06 · Contact Form Validation & Accessible Feedback
   ========================================================================== */
const formFields = {
  nombre: {
    input: document.getElementById('field-nombre'),
    error: document.getElementById('error-nombre'),
    validate: (val) => val.trim().length >= 2,
    message: 'Necesitamos tu nombre para responderte.',
  },
  empresa: {
    input: document.getElementById('field-empresa'),
    error: document.getElementById('error-empresa'),
    validate: (val) => val.trim().length >= 2,
    message: 'Contanos en qué organización trabajás.',
  },
  whatsapp: {
    input: document.getElementById('field-whatsapp'),
    error: document.getElementById('error-whatsapp'),
    validate: (val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 8 && digits.length <= 15;
    },
    message: 'Revisá el número: tiene que tener entre 8 y 15 dígitos.',
  },
  consulta: {
    input: document.getElementById('field-consulta'),
    error: document.getElementById('error-consulta'),
    validate: (val) => val.trim().length >= 8,
    message: 'Escribí al menos una línea contando qué necesitás.',
  },
};

function validateField(key) {
  const cfg = formFields[key];
  if (!cfg || !cfg.input || !cfg.error) return true;

  const isValid = cfg.validate(cfg.input.value);
  if (isValid) {
    cfg.input.setAttribute('aria-invalid', 'false');
    cfg.error.textContent = '';
    cfg.error.classList.add('hidden');
  } else {
    cfg.input.setAttribute('aria-invalid', 'true');
    cfg.error.textContent = cfg.message;
    cfg.error.classList.remove('hidden');
  }
  return isValid;
}

Object.keys(formFields).forEach((key) => {
  const cfg = formFields[key];
  if (!cfg.input) return;
  cfg.input.addEventListener('blur', () => {
    if (cfg.input.value.trim().length > 0 || cfg.input.getAttribute('aria-invalid') === 'true') {
      validateField(key);
    }
  });
  cfg.input.addEventListener('input', () => {
    if (cfg.input.getAttribute('aria-invalid') === 'true') {
      validateField(key);
    }
  });
});

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (formFeedback) {
      formFeedback.classList.add('hidden');
      formFeedback.textContent = '';
    }

    const keys = Object.keys(formFields);
    let firstInvalidInput = null;
    let allValid = true;

    keys.forEach((key) => {
      const ok = validateField(key);
      if (!ok) {
        allValid = false;
        if (!firstInvalidInput) firstInvalidInput = formFields[key].input;
      }
    });

    if (!allValid) {
      if (firstInvalidInput) firstInvalidInput.focus();
      return;
    }

    if (contactSubmitBtn && contactSubmitText) {
      contactSubmitBtn.disabled = true;
      contactSubmitBtn.setAttribute('aria-busy', 'true');
      contactSubmitText.textContent = 'Enviando…';
    }

    window.setTimeout(() => {
      if (contactSubmitBtn && contactSubmitText) {
        contactSubmitBtn.disabled = false;
        contactSubmitBtn.setAttribute('aria-busy', 'false');
        contactSubmitText.textContent = 'Enviar consulta';
      }

      contactForm.reset();
      setSelectedService('');
      keys.forEach((key) => {
        const cfg = formFields[key];
        if (cfg.input) cfg.input.removeAttribute('aria-invalid');
        if (cfg.error) cfg.error.classList.add('hidden');
      });

      if (formFeedback) {
        formFeedback.textContent =
          'Listo. Recibimos tu consulta y te escribimos por WhatsApp.';
        formFeedback.classList.remove('hidden');
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        gsap.fromTo(
          formFeedback,
          prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: prefersReduced ? 0.16 : 0.28,
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          }
        );
      }
    }, 650);
  });
}

/* ==========================================================================
   Header Scroll State, Top Progress Bar & Active Section Scrollspy
   ========================================================================== */
function updateScrollChrome() {
  const scrollY = window.scrollY || window.pageYOffset;
  if (header) {
    header.classList.toggle('is-scrolled', scrollY > 44);
  }

  if (scrollProgress) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
    scrollProgress.style.transform = `scaleX(${progress})`;
  }
}

window.addEventListener('scroll', updateScrollChrome, { passive: true });
window.addEventListener('resize', updateScrollChrome, { passive: true });
updateScrollChrome();

/* ==========================================================================
   GSAP Section-by-Section ScrollTrigger Engine (Efor demo-06 Fidelity)
   ========================================================================== */
function getAnimationFromVars(type) {
  switch (type) {
    case 'fade-down':
      return { opacity: 0, y: -16 };
    case 'slide-up':
      return { opacity: 0, y: 28, scale: 0.985 };
    case 'quote-rise':
      return { opacity: 0, y: 24, scale: 0.985 };
    case 'line-draw':
      return { scaleX: 0 };
    case 'fade-up':
    default:
      return { opacity: 0, y: 22 };
  }
}

function initGSAPChoreography() {
  const mm = gsap.matchMedia();

  // Scrollspy active state (always active)
  const spySections = ['enfoque', 'servicios', 'equipo', 'contacto'];
  spySections.forEach((id) => {
    const section = document.getElementById(id);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 48%',
      end: 'bottom 48%',
      onEnter: () => state.activeView === 'landing' && setActiveNav(id),
      onEnterBack: () => state.activeView === 'landing' && setActiveNav(id),
    });
  });

  ScrollTrigger.create({
    trigger: '#inicio',
    start: 'top top',
    end: 'bottom 48%',
    onEnterBack: () => state.activeView === 'landing' && setActiveNav(''),
  });

  // Full GSAP motion choreography when user allows motion
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    /* --------------------------------------------------------------------
       1. FOCAL HERO APERTURE ENTRANCE (Masked headline rise, hairline draw,
          subtle optical focus settle on photography, and 3i strip reveal)
       -------------------------------------------------------------------- */
    const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    const heroPhoto = document.querySelector('.hero-bg-img');
    if (heroPhoto) {
      heroTl.fromTo(
        heroPhoto,
        { scale: 1.04, filter: 'blur(4px)' },
        { scale: 1, filter: 'blur(0px)', duration: 0.82, ease: 'expo.out', clearProps: 'filter' },
        0
      );
    }
    heroTl
      .from('.hero-kicker', { opacity: 0, y: -10, duration: 0.42, clearProps: 'opacity,transform' }, 0.02)
      .from('.hero-kicker-rule', { scaleX: 0, duration: 0.44, clearProps: 'transform' }, 0.05)
      .from(
        '.hero-line',
        { yPercent: 100, opacity: 0, duration: 0.68, stagger: 0.08, ease: 'expo.out', clearProps: 'opacity,transform' },
        0.08
      )
      .from('.hero-accent-underline', { scaleX: 0, duration: 0.54, ease: 'expo.out', clearProps: 'transform' }, 0.28)
      .from('.hero-lede', { opacity: 0, y: 14, duration: 0.52, clearProps: 'opacity,transform' }, 0.22)
      .from('.hero-ctas', { opacity: 0, y: 12, duration: 0.48, clearProps: 'opacity,transform' }, 0.3)
      .from('.hero-strip', { opacity: 0, duration: 0.36, clearProps: 'opacity' }, 0.36)
      .from(
        '.hero-strip-item',
        { opacity: 0, y: 12, duration: 0.46, stagger: 0.055, clearProps: 'opacity,transform' },
        0.38
      )
      .from('.hero-scroll-cue', { opacity: 0, y: 6, duration: 0.38, clearProps: 'opacity,transform' }, 0.46);

    /* --------------------------------------------------------------------
       2. PARALLAX LAYERS (Tablet & Desktop only — keeps mobile touch scroll
          silky and avoids iOS Safari rubber-band repaint flicker)
       -------------------------------------------------------------------- */
    if (window.matchMedia('(min-width: 768px)').matches) {
      const heroBg = document.querySelector('.hero-bg-img');
      if (heroBg) {
        gsap.to(heroBg, {
          yPercent: 18,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: '#inicio',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
          },
        });
      }

      const heroWaveBack = document.querySelector('.hero-wave-back');
      if (heroWaveBack) {
        gsap.to(heroWaveBack, {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '#inicio',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      const bandBg = document.querySelector('.parallax-band-bg');
      if (bandBg && bandBg.parentElement) {
        gsap.to(bandBg, {
          yPercent: 24,
          ease: 'none',
          scrollTrigger: {
            trigger: bandBg.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      const closingBg = document.querySelector('.closing-bg-img');
      if (closingBg) {
        gsap.to(closingBg, {
          yPercent: 20,
          scale: 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: closingBg.closest('section'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }
    }

    /* --------------------------------------------------------------------
       3. SECTION-BY-SECTION CHOREOGRAPHY (Efor 0 / 150 / 300ms cascade
          whenever the visitor enters each section)
       -------------------------------------------------------------------- */
    gsap.utils.toArray('[data-section-animate]').forEach((section) => {
      const elements = Array.from(section.querySelectorAll('[data-anim]'));
      if (!elements.length) return;

      const sectionTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });

      elements.forEach((el) => {
        const type = el.getAttribute('data-anim') || 'fade-up';
        const delay = Math.min(0.28, parseFloat(el.getAttribute('data-delay') || '0') * 0.7);
        const fromVars = getAnimationFromVars(type);

        if (type === 'line-draw') {
          sectionTl.from(
            el,
            {
              scaleX: 0,
              duration: 0.52,
              ease: 'expo.out',
              clearProps: 'transform',
            },
            delay
          );
        } else {
          sectionTl.from(
            el,
            {
              ...fromVars,
              duration: type === 'slide-up' || type === 'quote-rise' ? 0.64 : 0.56,
              ease: 'expo.out',
              clearProps: 'opacity,transform',
            },
            delay
          );
        }
      });

      // Contact form internal rows staggered cascade right after form panel arrives
      const formRows = section.querySelectorAll('[data-form-row]');
      if (formRows.length) {
        sectionTl.from(
          formRows,
          {
            opacity: 0,
            y: 16,
            duration: 0.48,
            stagger: { each: 0.055, amount: 0.2 },
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          },
          0.22
        );
      }
    });

    /* --------------------------------------------------------------------
       4. STAGGERED CARD GRIDS (3i & 6 Services — capped stagger budget)
       -------------------------------------------------------------------- */
    gsap.utils.toArray('[data-anim-cards]').forEach((grid) => {
      const cards = grid.querySelectorAll('[data-card-item]');
      if (!cards.length) return;

      gsap.from(cards, {
        opacity: 0,
        y: 26,
        scale: 0.985,
        duration: 0.58,
        stagger: { each: 0.065, amount: 0.24 },
        ease: 'expo.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: grid,
          start: 'top 82%',
          once: true,
        },
      });
    });

    /* --------------------------------------------------------------------
       5. SUBGROUPS (¿Es para vos? animated rules + Equipo closing quote)
       -------------------------------------------------------------------- */
    gsap.utils.toArray('[data-anim-subgroup]').forEach((group) => {
      const items = group.querySelectorAll('[data-sub-item]');
      const rules = group.querySelectorAll('[data-sub-rule]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: group,
          start: 'top 84%',
          once: true,
        },
      });

      if (rules.length) {
        tl.from(
          rules,
          {
            scaleX: 0,
            duration: 0.54,
            stagger: { each: 0.06, amount: 0.18 },
            ease: 'expo.out',
            clearProps: 'transform',
          },
          0
        );
      }

      if (items.length) {
        tl.from(
          items,
          {
            opacity: 0,
            y: 18,
            duration: 0.52,
            stagger: { each: 0.06, amount: 0.2 },
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          },
          0.06
        );
      }
    });

    /* --------------------------------------------------------------------
       6. MÉTODO D.A.R. TIMELINE (Scrubbed progress line + bounce-free
          node arrival and directional card reveal)
       -------------------------------------------------------------------- */
    const darTimeline = document.getElementById('dar-timeline');
    const darProgress = document.getElementById('dar-line-progress');
    if (darTimeline && darProgress) {
      gsap.to(darProgress, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: darTimeline,
          start: 'top 66%',
          end: 'bottom 66%',
          scrub: 0.35,
        },
      });
    }

    gsap.utils.toArray('.dar-item').forEach((item) => {
      const card = item.querySelector('.dar-card');
      const node = item.querySelector('.dar-node');

      const itemTl = gsap.timeline({
        scrollTrigger: {
          trigger: item,
          start: 'top 82%',
          once: true,
        },
      });

      if (node) {
        itemTl.from(
          node,
          {
            scale: 0.84,
            opacity: 0,
            duration: 0.42,
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          },
          0
        );
      }

      if (card) {
        itemTl.from(
          card,
          {
            opacity: 0,
            x: 22,
            y: 12,
            duration: 0.58,
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          },
          0.06
        );
      }

      ScrollTrigger.create({
        trigger: item,
        start: 'top 64%',
        end: 'bottom 20%',
        onEnter: () => item.classList.add('is-active'),
        onLeaveBack: () => item.classList.remove('is-active'),
      });
    });

    /* --------------------------------------------------------------------
       7. EQUIPO PORTRAITS (Grounded arrival + subtle counter-zoom portrait)
       -------------------------------------------------------------------- */
    gsap.utils.toArray('[data-founder-card]').forEach((card, index) => {
      const frame = card.querySelector('[data-portrait-zoom]');
      const img = card.querySelector('.portrait-reveal');
      const rule = card.querySelector('[data-founder-rule]');
      const lines = card.querySelectorAll('[data-founder-line]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: 'top 82%',
          once: true,
        },
        delay: index * 0.1,
      });

      tl.from(
        card,
        {
          opacity: 0,
          y: 26,
          duration: 0.58,
          ease: 'expo.out',
          clearProps: 'opacity,transform',
        },
        0
      );

      if (frame) {
        tl.from(
          frame,
          {
            scale: 0.92,
            opacity: 0,
            y: 12,
            duration: 0.62,
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          },
          0.06
        );
      }

      if (img) {
        tl.from(
          img,
          {
            scale: 1.1,
            duration: 0.78,
            ease: 'expo.out',
            clearProps: 'transform',
          },
          0.06
        );
      }

      if (rule) {
        tl.from(
          rule,
          {
            scaleX: 0,
            duration: 0.52,
            ease: 'expo.out',
            clearProps: 'transform',
          },
          0.16
        );
      }

      if (lines.length) {
        tl.from(
          lines,
          {
            opacity: 0,
            y: 14,
            duration: 0.5,
            stagger: { each: 0.055, amount: 0.18 },
            ease: 'expo.out',
            clearProps: 'opacity,transform',
          },
          0.12
        );
      }
    });

  });

  // Ensure D.A.R. nodes remain highlighted under reduced motion
  mm.add('(prefers-reduced-motion: reduce)', () => {
    const darProgress = document.getElementById('dar-line-progress');
    if (darProgress) darProgress.style.transform = 'scaleY(1)';
    document.querySelectorAll('.dar-item').forEach((item) => item.classList.add('is-active'));
  });
}

/* ==========================================================================
   GSAP Editorial Photo-Deck & Testimonial Spread (Voces de procesos)
   ========================================================================== */
function initTestimonialCarousel() {
  const carousel = document.getElementById('testimonial-carousel');
  if (!carousel) return;

  const section = carousel.closest('section');
  const slides = Array.from(carousel.querySelectorAll('[data-carousel-slide]'));
  const deckCards = Array.from(carousel.querySelectorAll('[data-deck-card]'));
  const tabs = Array.from((section || document).querySelectorAll('[data-carousel-tab]'));
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const currentCounter = document.getElementById('carousel-current');
  const totalCounter = document.getElementById('carousel-total');
  const contextLabel = document.getElementById('carousel-context');
  const quoteMark = document.getElementById('carousel-quote-mark');
  const meterBar = document.getElementById('carousel-meter');

  if (slides.length < 2) return;
  if (totalCounter) {
    totalCounter.textContent = String(slides.length).padStart(2, '0');
  }

  const AUTOPLAY_SECONDS = 7.5;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeIndex = 0;
  let isTransitioning = false;
  let activeSlideTl = null;
  let progressTimeline = null;
  let isInViewport = false;
  let isUserPaused = false;
  let pointerStartX = null;
  let pointerStartY = null;
  let activePointerId = null;
  let suppressNextClick = false;

  function getDeckPoseForDepth(depth) {
    const width = window.innerWidth;
    const stepX = width >= 640 ? 14 : width >= 400 ? 8 : 6;
    const stepY = width >= 640 ? 12 : width >= 400 ? 8 : 7;
    const stepRot = width >= 640 ? 2.1 : width >= 400 ? 1.4 : 1.15;

    if (depth === 0) {
      return { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, zIndex: 40 };
    }
    if (depth === 1) {
      return { x: stepX, y: stepY, rotation: stepRot, scale: 0.95, opacity: 0.86, zIndex: 30 };
    }
    if (depth === 2) {
      return { x: stepX * 1.95, y: stepY * 1.9, rotation: stepRot * 1.9, scale: 0.9, opacity: 0.62, zIndex: 20 };
    }
    return { x: stepX * 2.75, y: stepY * 2.65, rotation: stepRot * 2.6, scale: 0.85, opacity: 0.34, zIndex: 10 };
  }

  function applyDeckStaticPoses(frontIdx) {
    const total = deckCards.length;
    deckCards.forEach((card, idx) => {
      const depth = (idx - frontIdx + total) % total;
      gsap.set(card, getDeckPoseForDepth(depth));
    });
  }

  function updateTabsUI(index) {
    tabs.forEach((tab, idx) => {
      const isCurrent = idx === index;
      tab.setAttribute('aria-pressed', String(isCurrent));
      tab.classList.toggle('opacity-55', !isCurrent);
      const bar = tab.querySelector('[data-tab-progress]');
      if (bar) {
        gsap.killTweensOf(bar);
        gsap.set(bar, { scaleX: isCurrent && prefersReduced ? 1 : 0 });
      }
    });

    if (meterBar) {
      gsap.killTweensOf(meterBar);
      gsap.set(meterBar, { scaleX: prefersReduced ? 1 : 0 });
    }

    if (currentCounter) {
      currentCounter.textContent = String(index + 1).padStart(2, '0');
    }
  }

  function canRunAutoplay() {
    return (
      !prefersReduced &&
      isInViewport &&
      !isUserPaused &&
      !isTransitioning &&
      state.activeView === 'landing' &&
      document.visibilityState === 'visible'
    );
  }

  function syncAutoplayState() {
    if (prefersReduced) return;
    if (canRunAutoplay()) {
      if (progressTimeline) {
        progressTimeline.resume();
      } else {
        startAutoplayProgress(activeIndex);
      }
    } else if (progressTimeline) {
      progressTimeline.pause();
    }
  }

  state.syncCarouselAutoplay = syncAutoplayState;

  function startAutoplayProgress(index) {
    if (progressTimeline) {
      progressTimeline.kill();
      progressTimeline = null;
    }

    if (prefersReduced) return;

    const activeTab = tabs[index];
    const tabBar = activeTab ? activeTab.querySelector('[data-tab-progress]') : null;
    const targets = [tabBar, meterBar].filter(Boolean);
    if (!targets.length) return;

    progressTimeline = gsap.fromTo(
      targets,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: AUTOPLAY_SECONDS,
        ease: 'none',
        paused: !canRunAutoplay(),
        onComplete: () => {
          goToSlide((activeIndex + 1) % slides.length, 1);
        },
      }
    );
  }

  function goToSlide(nextIndex, direction = 1) {
    if (nextIndex === activeIndex) return;

    // Interruptible transition: fast-settle any in-flight shuffle before starting the next
    if (activeSlideTl) {
      activeSlideTl.progress(1).kill();
      activeSlideTl = null;
      isTransitioning = false;
    }

    const prevIndex = activeIndex;
    const currentSlide = slides[prevIndex];
    const nextSlide = slides[nextIndex];
    const currentCard = deckCards[prevIndex] || null;
    const nextCard = deckCards[nextIndex] || null;
    const nextContext = nextSlide.getAttribute('data-context') || '';

    if (prefersReduced) {
      currentSlide.setAttribute('aria-hidden', 'true');
      currentSlide.classList.add('pointer-events-none');
      nextSlide.setAttribute('aria-hidden', 'false');
      nextSlide.classList.remove('pointer-events-none', 'opacity-0');
      gsap.to(currentSlide, { opacity: 0, duration: 0.16, ease: 'power1.out' });
      gsap.fromTo(nextSlide, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' });
      applyDeckStaticPoses(nextIndex);
      if (contextLabel) contextLabel.textContent = nextContext;
      activeIndex = nextIndex;
      updateTabsUI(activeIndex);
      return;
    }

    isTransitioning = true;
    if (progressTimeline) {
      progressTimeline.kill();
      progressTimeline = null;
    }

    const currentParts = currentSlide.querySelectorAll('[data-slide-part]');
    const nextParts = nextSlide.querySelectorAll('[data-slide-part]');
    const nextImg = nextCard ? nextCard.querySelector('img') : null;
    const total = deckCards.length;
    const travel = direction >= 0 ? 24 : -24;
    const deckSwing = direction >= 0 ? -48 : 48;

    const tl = gsap.timeline({
      onComplete: () => {
        currentSlide.setAttribute('aria-hidden', 'true');
        currentSlide.classList.add('pointer-events-none');
        gsap.set(currentSlide, { opacity: 0 });
        gsap.set(currentParts, { clearProps: 'opacity,transform,filter' });
        gsap.set(nextParts, { clearProps: 'opacity,transform,filter' });
        if (nextImg) gsap.set(nextImg, { clearProps: 'transform' });
        activeSlideTl = null;
        isTransitioning = false;
        startAutoplayProgress(activeIndex);
      },
    });
    activeSlideTl = tl;

    // Tactile 4-card GSAP print-deck fan shuffle (faster exit than arrival)
    if (currentCard && nextCard) {
      if (nextImg) gsap.set(nextImg, { scale: 1.06 });

      // Outgoing front card swings cleanly out of the stack
      tl.to(
        currentCard,
        {
          x: deckSwing,
          y: -10,
          rotation: direction >= 0 ? -4 : 4,
          scale: 0.96,
          duration: 0.24,
          ease: 'power2.in',
        },
        0
      );

      // Re-index z-depth across the whole 4-card deck right as the swing peaks
      tl.add(() => {
        deckCards.forEach((card, idx) => {
          const newDepth = (idx - nextIndex + total) % total;
          gsap.set(card, { zIndex: getDeckPoseForDepth(newDepth).zIndex });
        });
      }, 0.22);

      // Settle outgoing card into its new depth slot behind the stack
      const currentNewPose = getDeckPoseForDepth((prevIndex - nextIndex + total) % total);
      tl.to(
        currentCard,
        {
          x: currentNewPose.x,
          y: currentNewPose.y,
          rotation: currentNewPose.rotation,
          scale: currentNewPose.scale,
          opacity: currentNewPose.opacity,
          duration: 0.48,
          ease: 'expo.out',
        },
        0.24
      );

      // Fan every other card smoothly into its new physical slot
      deckCards.forEach((card, idx) => {
        if (idx === prevIndex) return;
        const newDepth = (idx - nextIndex + total) % total;
        const pose = getDeckPoseForDepth(newDepth);
        tl.to(
          card,
          {
            x: pose.x,
            y: pose.y,
            rotation: pose.rotation,
            scale: pose.scale,
            opacity: pose.opacity,
            duration: newDepth === 0 ? 0.56 : 0.48,
            ease: 'expo.out',
          },
          newDepth === 0 ? 0.14 : 0.18
        );
      });

      if (nextImg) {
        tl.to(
          nextImg,
          {
            scale: 1,
            duration: 0.72,
            ease: 'expo.out',
          },
          0.14
        );
      }
    }

    // Outgoing quote exits quickly
    tl.to(
      currentParts,
      {
        opacity: 0,
        y: -10,
        x: -travel * 0.4,
        duration: 0.22,
        stagger: 0.03,
        ease: 'power2.in',
      },
      0
    );

    if (contextLabel) {
      tl.to(
        contextLabel,
        {
          opacity: 0,
          y: -4,
          duration: 0.18,
          ease: 'power2.in',
          onComplete: () => {
            contextLabel.textContent = nextContext;
          },
        },
        0
      );
    }

    // Swap active slide visibility & counter
    tl.add(() => {
      nextSlide.setAttribute('aria-hidden', 'false');
      nextSlide.classList.remove('pointer-events-none', 'opacity-0');
      gsap.set(nextSlide, { opacity: 1 });
      gsap.set(nextParts, { opacity: 0, y: 12, x: travel * 0.35, filter: 'blur(3px)' });
      activeIndex = nextIndex;
      updateTabsUI(activeIndex);
    }, 0.24);

    // Incoming monumental quote & signature settle into crisp optical focus
    tl.to(
      nextParts,
      {
        opacity: 1,
        y: 0,
        x: 0,
        filter: 'blur(0px)',
        duration: 0.48,
        stagger: 0.07,
        ease: 'expo.out',
      },
      0.26
    );

    if (contextLabel) {
      tl.fromTo(
        contextLabel,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.36, ease: 'expo.out', clearProps: 'opacity,transform' },
        0.26
      );
    }

    if (quoteMark) {
      tl.fromTo(
        quoteMark,
        { scale: 0.92, opacity: 0.5 },
        { scale: 1, opacity: 1, duration: 0.42, ease: 'expo.out', clearProps: 'opacity,transform' },
        0.26
      );
    }
  }

  // Clicking either photo card in the deck: peeking card brings it forward, front card cycles to next
  deckCards.forEach((card, idx) => {
    card.addEventListener('click', (event) => {
      if (suppressNextClick) {
        event.preventDefault();
        return;
      }
      if (idx !== activeIndex) {
        goToSlide(idx, idx > activeIndex ? 1 : -1);
      } else {
        goToSlide((activeIndex + 1) % slides.length, 1);
      }
    });
  });

  // Controls
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const prevIdx = (activeIndex - 1 + slides.length) % slides.length;
      goToSlide(prevIdx, -1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const nextIdx = (activeIndex + 1) % slides.length;
      goToSlide(nextIdx, 1);
    });
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      const dir = idx > activeIndex ? 1 : -1;
      goToSlide(idx, dir);
    });
  });

  // Pause autoplay while reading, hovering, offscreen, or in a hidden tab
  const hoverZone = section || carousel;
  const pauseAutoplay = () => {
    isUserPaused = true;
    syncAutoplayState();
  };
  const resumeAutoplay = () => {
    isUserPaused = false;
    syncAutoplayState();
  };

  hoverZone.addEventListener('mouseenter', () => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      pauseAutoplay();
    }
  });
  hoverZone.addEventListener('mouseleave', () => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      resumeAutoplay();
    }
  });
  hoverZone.addEventListener('focusin', (event) => {
    if (event.target && event.target.matches(':focus-visible')) {
      pauseAutoplay();
    }
  });
  hoverZone.addEventListener('focusout', resumeAutoplay);
  document.addEventListener('visibilitychange', syncAutoplayState);

  // Keyboard support
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide((activeIndex + 1) % slides.length, 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSlide((activeIndex - 1 + slides.length) % slides.length, -1);
    }
  });

  // Axis-locked touch / pointer swipe support (never hijacks vertical page scroll or double-fires click)
  const resetSwipeTracking = () => {
    pointerStartX = null;
    pointerStartY = null;
    activePointerId = null;
  };

  carousel.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
    activePointerId = event.pointerId;
    if (event.pointerType === 'touch') {
      pauseAutoplay();
    }
  });

  carousel.addEventListener('pointerup', (event) => {
    if (pointerStartX === null || event.pointerId !== activePointerId) return;
    const deltaX = event.clientX - pointerStartX;
    const deltaY = event.clientY - pointerStartY;
    const isTouch = event.pointerType === 'touch';
    resetSwipeTracking();

    if (Math.abs(deltaX) >= 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      suppressNextClick = true;
      window.setTimeout(() => {
        suppressNextClick = false;
      }, 120);
      if (deltaX < 0) {
        goToSlide((activeIndex + 1) % slides.length, 1);
      } else {
        goToSlide((activeIndex - 1 + slides.length) % slides.length, -1);
      }
    } else if (isTouch) {
      resumeAutoplay();
    }
  });

  carousel.addEventListener('pointercancel', () => {
    resetSwipeTracking();
    resumeAutoplay();
  });

  // Keep deck offsets responsive on resize
  window.addEventListener('resize', () => {
    if (!isTransitioning) applyDeckStaticPoses(activeIndex);
  });

  // Initial pose & offscreen-aware autoplay lifecycle
  applyDeckStaticPoses(0);
  updateTabsUI(0);

  if (!prefersReduced) {
    ScrollTrigger.create({
      trigger: carousel,
      start: 'top 90%',
      end: 'bottom 10%',
      onEnter: () => {
        isInViewport = true;
        syncAutoplayState();
      },
      onEnterBack: () => {
        isInViewport = true;
        syncAutoplayState();
      },
      onLeave: () => {
        isInViewport = false;
        syncAutoplayState();
      },
      onLeaveBack: () => {
        isInViewport = false;
        syncAutoplayState();
      },
    });
  }
}

/* ==========================================================================
   Bootstrap Initial Route & Animations
   ========================================================================== */
function init() {
  const skipLink = document.getElementById('skip-to-content');
  if (skipLink) {
    skipLink.addEventListener('click', (event) => {
      event.preventDefault();
      const activeMain = state.activeView === 'procesos' ? viewProcesos : viewLanding;
      if (!activeMain) return;
      activeMain.setAttribute('tabindex', '-1');
      activeMain.focus({ preventScroll: false });
    });
  }

  if (window.location.hash === '#mejora-de-procesos') {
    if (viewLanding) viewLanding.hidden = true;
    if (viewProcesos) viewProcesos.hidden = false;
    state.activeView = 'procesos';
    document.title = PAGE_TITLES.procesos;
    setActiveNav('servicios');
    initProcesosScrollChoreography();
  }

  initGSAPChoreography();
  initTestimonialCarousel();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
