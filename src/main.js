import '@fortawesome/fontawesome-free/css/all.min.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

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
      gsap.fromTo(
        serviceChipWrap,
        { opacity: 0, y: -8, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.4)', clearProps: 'transform' }
      );
    } else {
      serviceChipWrap.classList.add('hidden');
      serviceChipLabel.textContent = '';
    }
  }
}

/* ==========================================================================
   Mobile Navigation Drawer
   ========================================================================== */
function openMobileDrawer() {
  if (!mobileDrawer || !mobileOpenBtn) return;
  mobileDrawer.setAttribute('aria-hidden', 'false');
  mobileOpenBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMobileDrawer() {
  if (!mobileDrawer || !mobileOpenBtn) return;
  mobileDrawer.setAttribute('aria-hidden', 'true');
  mobileOpenBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

if (mobileOpenBtn) mobileOpenBtn.addEventListener('click', openMobileDrawer);
if (mobileCloseBtn) mobileCloseBtn.addEventListener('click', closeMobileDrawer);
if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobileDrawer);

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileDrawer?.getAttribute('aria-hidden') === 'false') {
    closeMobileDrawer();
  }
});

/* ==========================================================================
   GSAP Smooth Section-to-Section Scrolling
   ========================================================================== */
function smoothScrollToY(targetY) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clampedY = Math.max(0, targetY);

  if (prefersReduced) {
    window.scrollTo({ top: clampedY, behavior: 'auto' });
    return;
  }

  const scrollProxy = { y: window.scrollY || window.pageYOffset };
  const distance = Math.abs(clampedY - scrollProxy.y);
  const duration = Math.min(1.05, Math.max(0.55, distance / 1800));

  gsap.to(scrollProxy, {
    y: clampedY,
    duration,
    ease: 'power3.inOut',
    onUpdate: () => window.scrollTo(0, scrollProxy.y),
  });
}

function setActiveNav(sectionId) {
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute('data-nav-link') === sectionId;
    link.classList.toggle('is-active', isMatch);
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
    { opacity: 0, y: 20 },
    {
      opacity: 1,
      y: 0,
      duration: 0.52,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    }
  );

  document.querySelectorAll('[data-procesos-section]').forEach((section) => {
    const animItems = Array.from(section.querySelectorAll('[data-p-anim]'));
    const rules = Array.from(section.querySelectorAll('[data-p-rule]'));

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 80%',
        once: true,
      },
    });

    if (tl.scrollTrigger) state.procesosTriggers.push(tl.scrollTrigger);

    animItems.forEach((el) => {
      const kind = el.getAttribute('data-p-anim');
      const delay = parseFloat(el.getAttribute('data-delay') || '0');
      const fromVars =
        kind === 'slide-up'
          ? { opacity: 0, y: 64, scale: 0.96 }
          : { opacity: 0, y: 44 };

      tl.fromTo(
        el,
        fromVars,
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          ease: 'power3.out',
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
          duration: 0.78,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
        },
        0.18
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
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (nextView === 'procesos') {
      setActiveNav('servicios');
      initProcesosScrollChoreography();
    } else {
      clearProcesosScrollTriggers();
      ScrollTrigger.refresh();
      if (targetSection) {
        requestAnimationFrame(() => scrollToSection(targetSection));
      }
    }

    if (!prefersReduced) {
      gsap.fromTo(
        incoming,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          onComplete: () => ScrollTrigger.refresh(),
        }
      );
    }
  };

  if (prefersReduced) {
    swapViews();
  } else {
    gsap.to(outgoing, {
      opacity: 0,
      y: -12,
      duration: 0.25,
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
    setTimeout(() => {
      const firstInput = document.getElementById('field-nombre');
      if (firstInput) firstInput.focus({ preventScroll: true });
    }, 850);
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
      contactSubmitText.textContent = 'Enviando…';
    }

    window.setTimeout(() => {
      if (contactSubmitBtn && contactSubmitText) {
        contactSubmitBtn.disabled = false;
        contactSubmitText.textContent = 'Enviar consulta';
      }

      contactForm.reset();
      keys.forEach((key) => {
        const cfg = formFields[key];
        if (cfg.input) cfg.input.removeAttribute('aria-invalid');
        if (cfg.error) cfg.error.classList.add('hidden');
      });

      if (formFeedback) {
        formFeedback.textContent =
          'Listo. Recibimos tu consulta y te escribimos por WhatsApp.';
        formFeedback.classList.remove('hidden');
        gsap.fromTo(
          formFeedback,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', clearProps: 'transform' }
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
      return { opacity: 0, y: -30 };
    case 'slide-up':
      return { opacity: 0, y: 74, scale: 0.96 };
    case 'quote-rise':
      return { opacity: 0, y: 50, scale: 0.96 };
    case 'line-draw':
      return { scaleX: 0 };
    case 'fade-up':
    default:
      return { opacity: 0, y: 48 };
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
       1. HERO ENTRANCE (Efor Section 1: fadeInDown kicker + masked headline
          lines + golden accent underline + lede + CTAs + 3i wave)
       -------------------------------------------------------------------- */
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('.hero-kicker', { opacity: 0, y: -12, duration: 0.42, clearProps: 'transform' }, 0)
      .from('.hero-kicker-rule', { scaleX: 0, duration: 0.38, clearProps: 'transform' }, 0.04)
      .from(
        '.hero-line',
        { yPercent: 52, opacity: 0, duration: 0.56, stagger: 0.06, ease: 'power3.out', clearProps: 'transform' },
        0.06
      )
      .from('.hero-accent-underline', { scaleX: 0, duration: 0.46, ease: 'power3.out', clearProps: 'transform' }, 0.24)
      .from('.hero-lede', { opacity: 0, y: 18, duration: 0.48, clearProps: 'transform' }, 0.18)
      .from('.hero-ctas', { opacity: 0, y: 16, duration: 0.45, clearProps: 'transform' }, 0.26)
      .from('.hero-strip', { opacity: 0, duration: 0.36 }, 0.32)
      .from(
        '.hero-strip-item',
        { opacity: 0, y: 14, duration: 0.44, stagger: 0.055, clearProps: 'transform' },
        0.34
      )
      .from('.hero-scroll-cue', { opacity: 0, y: 8, duration: 0.36, clearProps: 'transform' }, 0.42);

    /* --------------------------------------------------------------------
       2. PARALLAX LAYERS (Efor jet_parallax_layout scroll depth)
       -------------------------------------------------------------------- */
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
        const delay = parseFloat(el.getAttribute('data-delay') || '0');
        const fromVars = getAnimationFromVars(type);

        if (type === 'line-draw') {
          sectionTl.from(
            el,
            {
              scaleX: 0,
              duration: 0.65,
              ease: 'power3.out',
              clearProps: 'transform',
            },
            delay
          );
        } else {
          sectionTl.from(
            el,
            {
              ...fromVars,
              duration: type === 'slide-up' || type === 'quote-rise' ? 0.98 : 0.85,
              ease: 'power3.out',
              clearProps: 'opacity,transform',
            },
            delay
          );
        }
      });

      // Contact form internal rows staggered cascade right after form panel slides in
      const formRows = section.querySelectorAll('[data-form-row]');
      if (formRows.length) {
        sectionTl.from(
          formRows,
          {
            opacity: 0,
            y: 26,
            duration: 0.68,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          },
          0.34
        );
      }
    });

    /* --------------------------------------------------------------------
       4. STAGGERED CARD GRIDS (3i & 6 Services — Efor 150ms wave)
       -------------------------------------------------------------------- */
    gsap.utils.toArray('[data-anim-cards]').forEach((grid) => {
      const cards = grid.querySelectorAll('[data-card-item]');
      if (!cards.length) return;

      gsap.from(cards, {
        opacity: 0,
        y: 56,
        scale: 0.95,
        duration: 0.86,
        stagger: 0.13,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: grid,
          start: 'top 80%',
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
          start: 'top 82%',
          once: true,
        },
      });

      if (rules.length) {
        tl.from(
          rules,
          {
            scaleX: 0,
            duration: 0.72,
            stagger: 0.12,
            ease: 'power3.out',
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
            y: 36,
            duration: 0.78,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          },
          0.08
        );
      }
    });

    /* --------------------------------------------------------------------
       6. MÉTODO D.A.R. TIMELINE (Efor jet-timeline scrubbed progress line,
          node pop with back.out, and directional card slide)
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
          start: 'top 80%',
          once: true,
        },
      });

      if (node) {
        itemTl.from(
          node,
          {
            scale: 0.55,
            opacity: 0,
            duration: 0.55,
            ease: 'back.out(1.8)',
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
            x: 38,
            y: 26,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          },
          0.08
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
       7. EQUIPO PORTRAITS (Efor Section 4: zoomIn container + counter-zoom
          photo + staggered bio lines)
       -------------------------------------------------------------------- */
    gsap.utils.toArray('[data-founder-card]').forEach((card, index) => {
      const frame = card.querySelector('[data-portrait-zoom]');
      const img = card.querySelector('.portrait-reveal');
      const rule = card.querySelector('[data-founder-rule]');
      const lines = card.querySelectorAll('[data-founder-line]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: 'top 80%',
          once: true,
        },
        delay: index * 0.16,
      });

      tl.from(
        card,
        {
          opacity: 0,
          y: 48,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        },
        0
      );

      if (frame) {
        tl.from(
          frame,
          {
            scale: 0.84,
            opacity: 0,
            y: 20,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          },
          0.1
        );
      }

      if (img) {
        tl.from(
          img,
          {
            scale: 1.18,
            duration: 1.1,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          0.1
        );
      }

      if (rule) {
        tl.from(
          rule,
          {
            scaleX: 0,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0.26
        );
      }

      if (lines.length) {
        tl.from(
          lines,
          {
            opacity: 0,
            y: 26,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          },
          0.2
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
  let progressTimeline = null;
  let pointerStartX = null;

  function getDeckPoseForDepth(depth) {
    const isDesktop = window.innerWidth >= 640;
    const stepX = isDesktop ? 14 : 9;
    const stepY = isDesktop ? 12 : 9;
    const stepRot = isDesktop ? 2.1 : 1.5;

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
        onComplete: () => {
          goToSlide((activeIndex + 1) % slides.length, 1);
        },
      }
    );
  }

  function goToSlide(nextIndex, direction = 1) {
    if (isTransitioning || nextIndex === activeIndex) return;

    const prevIndex = activeIndex;
    const currentSlide = slides[prevIndex];
    const nextSlide = slides[nextIndex];
    const currentCard = deckCards[prevIndex] || null;
    const nextCard = deckCards[nextIndex] || null;
    const nextContext = nextSlide.getAttribute('data-context') || '';

    if (prefersReduced) {
      currentSlide.setAttribute('aria-hidden', 'true');
      currentSlide.classList.add('pointer-events-none', 'opacity-0');
      nextSlide.setAttribute('aria-hidden', 'false');
      nextSlide.classList.remove('pointer-events-none', 'opacity-0');
      applyDeckStaticPoses(nextIndex);
      if (contextLabel) contextLabel.textContent = nextContext;
      activeIndex = nextIndex;
      updateTabsUI(activeIndex);
      return;
    }

    isTransitioning = true;
    if (progressTimeline) progressTimeline.kill();

    const currentParts = currentSlide.querySelectorAll('[data-slide-part]');
    const nextParts = nextSlide.querySelectorAll('[data-slide-part]');
    const nextImg = nextCard ? nextCard.querySelector('img') : null;
    const total = deckCards.length;
    const travel = direction >= 0 ? 36 : -36;
    const deckSwing = direction >= 0 ? -56 : 56;

    const tl = gsap.timeline({
      onComplete: () => {
        currentSlide.setAttribute('aria-hidden', 'true');
        currentSlide.classList.add('pointer-events-none');
        gsap.set(currentSlide, { opacity: 0 });
        gsap.set(currentParts, { clearProps: 'opacity,transform' });
        gsap.set(nextParts, { clearProps: 'opacity,transform' });
        if (nextImg) gsap.set(nextImg, { clearProps: 'transform' });
        isTransitioning = false;
        startAutoplayProgress(activeIndex);
      },
    });

    // Tactile 4-card GSAP print-deck fan shuffle
    if (currentCard && nextCard) {
      if (nextImg) gsap.set(nextImg, { scale: 1.08 });

      // Outgoing front card swings cleanly out of the stack
      tl.to(
        currentCard,
        {
          x: deckSwing,
          y: -14,
          rotation: direction >= 0 ? -4.8 : 4.8,
          scale: 0.96,
          duration: 0.32,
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
      }, 0.3);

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
          duration: 0.58,
          ease: 'power3.out',
        },
        0.32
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
            duration: newDepth === 0 ? 0.68 : 0.6,
            ease: 'power3.out',
          },
          newDepth === 0 ? 0.18 : 0.24
        );
      });

      if (nextImg) {
        tl.to(
          nextImg,
          {
            scale: 1,
            duration: 0.95,
            ease: 'power2.out',
          },
          0.18
        );
      }
    }

    // Outgoing quote glides gently away
    tl.to(
      currentParts,
      {
        opacity: 0,
        y: -14,
        x: -travel * 0.45,
        duration: 0.3,
        stagger: 0.04,
        ease: 'power2.in',
      },
      0
    );

    if (contextLabel) {
      tl.to(
        contextLabel,
        {
          opacity: 0,
          y: -6,
          duration: 0.22,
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
      gsap.set(nextParts, { opacity: 0, y: 18, x: travel * 0.45 });
      activeIndex = nextIndex;
      updateTabsUI(activeIndex);
    }, 0.32);

    // Incoming monumental quote & signature stagger in
    tl.to(
      nextParts,
      {
        opacity: 1,
        y: 0,
        x: 0,
        duration: 0.62,
        stagger: 0.09,
        ease: 'power3.out',
      },
      0.35
    );

    if (contextLabel) {
      tl.fromTo(
        contextLabel,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.44, ease: 'power3.out', clearProps: 'transform' },
        0.35
      );
    }

    if (quoteMark) {
      tl.fromTo(
        quoteMark,
        { scale: 0.86, opacity: 0.45 },
        { scale: 1, opacity: 1, duration: 0.56, ease: 'back.out(1.7)', clearProps: 'transform' },
        0.35
      );
    }
  }

  // Clicking either photo card in the deck: peeking card brings it forward, front card cycles to next
  deckCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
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

  // Pause autoplay while reading or hovering over section controls
  const hoverZone = section || carousel;
  const pauseAutoplay = () => {
    if (progressTimeline) progressTimeline.pause();
  };
  const resumeAutoplay = () => {
    if (progressTimeline && !isTransitioning) progressTimeline.resume();
  };

  hoverZone.addEventListener('mouseenter', pauseAutoplay);
  hoverZone.addEventListener('mouseleave', resumeAutoplay);
  hoverZone.addEventListener('focusin', pauseAutoplay);
  hoverZone.addEventListener('focusout', resumeAutoplay);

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

  // Touch / pointer swipe support
  carousel.addEventListener('pointerdown', (event) => {
    pointerStartX = event.clientX;
  });

  carousel.addEventListener('pointerup', (event) => {
    if (pointerStartX === null) return;
    const deltaX = event.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(deltaX) < 42) return;
    if (deltaX < 0) {
      goToSlide((activeIndex + 1) % slides.length, 1);
    } else {
      goToSlide((activeIndex - 1 + slides.length) % slides.length, -1);
    }
  });

  // Keep deck offsets responsive on resize
  window.addEventListener('resize', () => {
    if (!isTransitioning) applyDeckStaticPoses(activeIndex);
  });

  // Initial pose & autoplay start on scroll enter
  applyDeckStaticPoses(0);
  updateTabsUI(0);

  if (!prefersReduced) {
    ScrollTrigger.create({
      trigger: carousel,
      start: 'top 85%',
      once: true,
      onEnter: () => startAutoplayProgress(0),
    });
  }
}

/* ==========================================================================
   Bootstrap Initial Route & Animations
   ========================================================================== */
function init() {
  if (window.location.hash === '#mejora-de-procesos') {
    if (viewLanding) viewLanding.hidden = true;
    if (viewProcesos) viewProcesos.hidden = false;
    state.activeView = 'procesos';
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
