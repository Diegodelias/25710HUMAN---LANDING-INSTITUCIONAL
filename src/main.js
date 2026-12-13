import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Posibilia — Pure Vanilla JS + GSAP Section-by-Section Choreography
 * Inspired by Efor demo-06 (fadeInDown, staggered fadeInUp 150ms cadence,
 * slideInUp panels, zoomIn portraits, jet-timeline progress & scroll parallax).
 */

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '5491100000000';
const CONTACT_EMAIL = 'hola@posibilia.com.ar';
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';

const state = {
  activeView: 'landing', // 'landing' | 'procesos'
  selectedService: '',
  procesosTriggers: [],
  procesosTweens: [],
  activeScrollTween: null,
  syncCarouselAutoplay: null,
};

const PAGE_TITLES = {
  landing: 'Posibilia — Equipos y liderazgo que rinden sin desgastarse',
  procesos: 'Mejora de procesos · junto a Kaizen2B — Posibilia',
};

/* ==========================================================================
   DOM References
   ========================================================================== */
const header = document.getElementById('site-header');
const scrollProgress = document.getElementById('scroll-progress');
const viewLanding = document.getElementById('view-landing');
const viewProcesos = document.getElementById('view-procesos');
const siteFooter = document.querySelector('footer');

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
  let waText = 'Hola Posibilia, les escribo desde la web. Quiero conversar sobre un equipo.';
  let mailSubject = 'Consulta desde la web — Posibilia';
  let mailBody = 'Hola Posibilia,\n\nQuiero conversar sobre un equipo.';

  if (serviceName === 'Mejora de procesos') {
    waText =
      'Hola Posibilia, les escribo desde la web. Quiero consultar por Mejora de procesos junto a Kaizen2B.';
    mailSubject = 'Consulta desde la web — Mejora de procesos';
    mailBody =
      'Hola Posibilia,\n\nQuiero consultar por Mejora de procesos junto a Kaizen2B.';
  } else if (serviceName) {
    waText = `Hola Posibilia, les escribo desde la web. Quiero consultar por ${serviceName}.`;
    mailSubject = `Consulta desde la web — ${serviceName}`;
    mailBody = `Hola Posibilia,\n\nQuiero consultar por ${serviceName}.`;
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

function setBackgroundInert(isInert) {
  [header, viewLanding, viewProcesos, siteFooter].forEach((el) => {
    if (el) el.inert = isInert;
  });
}

function openMobileDrawer() {
  if (!mobileDrawer || !mobileOpenBtn) return;
  mobileDrawer.inert = false;
  mobileDrawer.setAttribute('aria-hidden', 'false');
  mobileOpenBtn.setAttribute('aria-expanded', 'true');
  setBackgroundInert(true);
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
  mobileDrawer.inert = true;
  mobileOpenBtn.setAttribute('aria-expanded', 'false');
  setBackgroundInert(false);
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

const AMBITO_HASH_TO_KEY = {
  'servicios-empresas': 'empresas',
  'servicios-educativo': 'educativo',
  'servicios-superw': 'superw',
};

let activateServiciosAmbitoFn = null;

function scrollToSection(sectionId) {
  if (!sectionId || sectionId === 'inicio') {
    smoothScrollToY(0);
    return;
  }
  const ambitoKey = AMBITO_HASH_TO_KEY[sectionId];
  if (ambitoKey && typeof activateServiciosAmbitoFn === 'function') {
    activateServiciosAmbitoFn(ambitoKey, { animate: false });
  }
  const target = ambitoKey
    ? document.getElementById('servicios')
    : document.getElementById(sectionId);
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
  state.procesosTweens.forEach((tw) => tw.kill());
  state.procesosTweens = [];
}

function initProcesosScrollChoreography() {
  clearProcesosScrollTriggers();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const trackTween = (tw) => {
    if (tw) state.procesosTweens.push(tw);
    return tw;
  };

  /* --------------------------------------------------------------------
     Hero Banner Choreography (Editorial reveal + Kaizen orbital cycles)
     -------------------------------------------------------------------- */
  const heroTl = trackTween(gsap.timeline());

  heroTl.fromTo(
    '.procesos-enter',
    { opacity: 0, y: 18 },
    {
      opacity: 1,
      y: 0,
      duration: 0.54,
      stagger: { each: 0.06, amount: 0.22 },
      ease: 'expo.out',
      clearProps: 'opacity,transform',
    },
    0
  );

  const heroRule = viewProcesos?.querySelector('[data-procesos-hero-rule]');
  if (heroRule) {
    heroTl.fromTo(
      heroRule,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.56, ease: 'expo.out', clearProps: 'transform' },
      0.08
    );
  }

  const heroCard = viewProcesos?.querySelector('[data-procesos-card]');
  const heroCardRows = viewProcesos?.querySelectorAll('[data-procesos-card-row]');
  const heroCardSheen = viewProcesos?.querySelector('[data-procesos-card-sheen]');

  if (heroCard) {
    heroTl.fromTo(
      heroCard,
      { opacity: 0, y: 22 },
      { opacity: 1, y: 0, duration: 0.64, ease: 'expo.out', clearProps: 'opacity,transform' },
      0.14
    );
  }

  if (heroCardRows?.length) {
    heroTl.fromTo(
      heroCardRows,
      { opacity: 0, x: -10 },
      {
        opacity: 1,
        x: 0,
        duration: 0.48,
        stagger: 0.08,
        ease: 'expo.out',
        clearProps: 'opacity,transform',
      },
      0.28
    );
  }

  if (heroCardSheen) {
    heroTl.fromTo(
      heroCardSheen,
      { xPercent: -110, opacity: 0.9 },
      { xPercent: 320, opacity: 0, duration: 1.25, ease: 'power2.inOut' },
      0.42
    );
  }

  // Architectural Kaizen orbital rings: subtle entrance + slow living counter-rotation
  const procesosHero = document.getElementById('procesos-hero');
  const ambientLoops = [];

  if (procesosHero) {
    const orbitSvg = procesosHero.querySelector('[data-procesos-orbit-svg]');
    const outerRing = procesosHero.querySelector('[data-orbit-ring="outer"]');
    const midRing = procesosHero.querySelector('[data-orbit-ring="mid"]');
    const innerRing = procesosHero.querySelector('[data-orbit-ring="inner"]');
    const orbitNodes = procesosHero.querySelectorAll('[data-orbit-node]');
    const heroAura = procesosHero.querySelector('[data-procesos-aura]');
    const parallaxLayers = procesosHero.querySelectorAll('[data-procesos-parallax]');

    if (orbitSvg) {
      heroTl.fromTo(
        orbitSvg,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 1.05, ease: 'expo.out', clearProps: 'opacity,transform' },
        0.06
      );
    }

    if (outerRing) {
      ambientLoops.push(
        trackTween(
          gsap.to(outerRing, {
            rotation: 360,
            svgOrigin: '300 300',
            duration: 92,
            ease: 'none',
            repeat: -1,
          })
        )
      );
    }

    if (midRing) {
      ambientLoops.push(
        trackTween(
          gsap.to(midRing, {
            rotation: -360,
            svgOrigin: '300 300',
            duration: 68,
            ease: 'none',
            repeat: -1,
          })
        )
      );
    }

    if (innerRing) {
      ambientLoops.push(
        trackTween(
          gsap.to(innerRing, {
            rotation: 360,
            svgOrigin: '300 300',
            duration: 120,
            ease: 'none',
            repeat: -1,
          })
        )
      );
    }

    if (orbitNodes.length) {
      orbitNodes.forEach((node, idx) => {
        ambientLoops.push(
          trackTween(
            gsap.to(node, {
              opacity: 0.25,
              duration: 3.2 + idx * 0.7,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
              delay: idx * 0.45,
            })
          )
        );
      });
    }

    if (heroAura) {
      ambientLoops.push(
        trackTween(
          gsap.to(heroAura, {
            x: -20,
            y: 14,
            scale: 1.04,
            duration: 11,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          })
        )
      );
    }

    // Pause ambient loops when hero scrolls off-screen
    if (ambientLoops.length) {
      state.procesosTriggers.push(
        ScrollTrigger.create({
          trigger: procesosHero,
          start: 'top bottom',
          end: 'bottom top',
          onLeave: () => ambientLoops.forEach((tw) => tw.pause()),
          onEnterBack: () => ambientLoops.forEach((tw) => tw.resume()),
        })
      );
    }

    // Subtle scroll-linked parallax depth on desktop
    if (parallaxLayers.length && window.matchMedia('(min-width: 768px)').matches) {
      const parallaxTw = trackTween(
        gsap.to(parallaxLayers, {
          y: 42,
          ease: 'none',
          scrollTrigger: {
            trigger: procesosHero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        })
      );
      if (parallaxTw.scrollTrigger) state.procesosTriggers.push(parallaxTw.scrollTrigger);
    }
  }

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
      duration: 0.15,
      ease: 'power2.out',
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

document.querySelectorAll('[data-scroll-local]').forEach((trigger) => {
  trigger.addEventListener('click', (event) => {
    const targetId = trigger.getAttribute('data-scroll-local') || '';
    if (!targetId) return;
    event.preventDefault();
    scrollToSection(targetId);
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

function showFormFeedback(message, isError = false) {
  if (!formFeedback) return;
  formFeedback.textContent = message;
  formFeedback.classList.toggle('border-danger-border/60', isError);
  formFeedback.classList.toggle('text-danger', isError);
  formFeedback.classList.toggle('border-leaf/35', !isError);
  formFeedback.classList.toggle('text-leaf', !isError);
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

if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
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

    const payload = {
      nombre: formFields.nombre.input?.value.trim() || '',
      empresa: formFields.empresa.input?.value.trim() || '',
      whatsapp: formFields.whatsapp.input?.value.trim() || '',
      consulta: formFields.consulta.input?.value.trim() || '',
      servicio: state.selectedService || '',
    };

    if (!CONTACT_ENDPOINT) {
      const subject = payload.servicio
        ? `Consulta desde la web — ${payload.servicio}`
        : 'Consulta desde la web — Posibilia';
      const bodyLines = [
        `Nombre: ${payload.nombre}`,
        `Empresa: ${payload.empresa}`,
        `WhatsApp: ${payload.whatsapp}`,
        payload.servicio ? `Servicio de interés: ${payload.servicio}` : null,
        '',
        'Consulta:',
        payload.consulta,
      ].filter((line) => line !== null);
      const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
      window.location.href = mailtoUrl;
      showFormFeedback(
        `Abrimos tu correo con la consulta completa para enviarla a ${CONTACT_EMAIL}. Tus datos siguen cargados por si necesitás copiarlos o volver a intentar.`
      );
      return;
    }

    if (contactSubmitBtn && contactSubmitText) {
      contactSubmitBtn.disabled = true;
      contactSubmitBtn.setAttribute('aria-busy', 'true');
      contactSubmitText.textContent = 'Enviando…';
    }

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      contactForm.reset();
      setSelectedService('');
      keys.forEach((key) => {
        const cfg = formFields[key];
        if (cfg.input) cfg.input.removeAttribute('aria-invalid');
        if (cfg.error) cfg.error.classList.add('hidden');
      });

      showFormFeedback('Listo. Recibimos tu consulta y te escribimos por WhatsApp.');
    } catch {
      showFormFeedback(
        'No pudimos enviar la consulta. Probá otra vez: tus datos quedan cargados.',
        true
      );
    } finally {
      if (contactSubmitBtn && contactSubmitText) {
        contactSubmitBtn.disabled = false;
        contactSubmitBtn.setAttribute('aria-busy', 'false');
        contactSubmitText.textContent = 'Enviar consulta';
      }
    }
  });
}

/* ==========================================================================
   Header Scroll State, Top Progress Bar (Cached scrollHeight + rAF-batched)
   ========================================================================== */
let cachedScrollRange = 0;
let scrollChromeRafId = 0;
let lastHeaderScrolled = null;

function measureScrollRange() {
  cachedScrollRange = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function flushScrollChrome() {
  scrollChromeRafId = 0;
  const scrollY = window.scrollY || window.pageYOffset;

  if (header) {
    const isScrolled = scrollY > 44;
    if (isScrolled !== lastHeaderScrolled) {
      lastHeaderScrolled = isScrolled;
      header.classList.toggle('is-scrolled', isScrolled);
    }
  }

  if (scrollProgress) {
    const progress = cachedScrollRange > 0 ? Math.min(1, Math.max(0, scrollY / cachedScrollRange)) : 0;
    scrollProgress.style.transform = `scaleX(${progress})`;
  }
}

function updateScrollChrome() {
  if (!scrollChromeRafId) {
    scrollChromeRafId = requestAnimationFrame(flushScrollChrome);
  }
}

function handleViewportMetricsChange() {
  measureScrollRange();
  updateScrollChrome();
}

window.addEventListener('scroll', updateScrollChrome, { passive: true });
window.addEventListener('resize', handleViewportMetricsChange, { passive: true });
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(handleViewportMetricsChange).observe(document.documentElement);
}
measureScrollRange();
flushScrollChrome();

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

  // Pause Hero ambient waves whenever #inicio is scrolled off-screen (zero idle GPU work)
  const heroSection = document.getElementById('inicio');
  if (heroSection) {
    ScrollTrigger.create({
      trigger: heroSection,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => heroSection.classList.remove('is-waves-paused'),
      onEnterBack: () => heroSection.classList.remove('is-waves-paused'),
      onLeave: () => heroSection.classList.add('is-waves-paused'),
      onLeaveBack: () => heroSection.classList.add('is-waves-paused'),
    });
  }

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
      .from(
        '.hero-line',
        { yPercent: 100, opacity: 0, duration: 0.68, stagger: 0.08, ease: 'expo.out', clearProps: 'opacity,transform' },
        0.02
      )
      // La frase que "no se ve" entra desenfocada y se va enfocando
      .fromTo(
        '.hero-punch',
        { opacity: 0, filter: 'blur(14px)' },
        { opacity: 1, filter: 'blur(0px)', duration: 1.4, ease: 'power2.out', clearProps: 'opacity,filter' },
        0.55
      )
      .fromTo('.hero-zoom', { scale: 1.12 }, { scale: 1, duration: 7, ease: 'power2.out' }, 0)
      .from('.hero-ctas', { opacity: 0, y: 12, duration: 0.48, clearProps: 'opacity,transform' }, 0.18)
      .from('.hero-strip', { opacity: 0, duration: 0.36, clearProps: 'opacity' }, 0.28)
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
       2B. SOMOS POSIBILIA (#bienvenida) — Bespoke Emblem Stroke-Draw,
           Scrubbed Editorial Divider & Layered Typography Entrance
       -------------------------------------------------------------------- */
    const bienvenidaSection = document.getElementById('bienvenida');
    if (bienvenidaSection) {
      const framePath = bienvenidaSection.querySelector('[data-bienvenida-frame]');
      const letterPath = bienvenidaSection.querySelector('[data-bienvenida-letter]');
      const sparkDot = bienvenidaSection.querySelector('[data-bienvenida-spark]');
      const ruleEl = bienvenidaSection.querySelector('[data-bienvenida-rule]');
      const statementEl = bienvenidaSection.querySelector('[data-bienvenida-statement]');
      const siUnderlineEl = bienvenidaSection.querySelector('[data-bienvenida-si-underline]');
      const reveals = bienvenidaSection.querySelectorAll('[data-bienvenida-reveal]');
      const dividerProgress = document.getElementById('bienvenida-divider-progress');

      const bienvenidaTl = gsap.timeline({
        scrollTrigger: {
          trigger: bienvenidaSection,
          start: 'top 80%',
          once: true,
        },
      });

      // Trace the open-aperture frame & editorial P stroke live on scroll entry
      if (framePath && typeof framePath.getTotalLength === 'function') {
        const len = framePath.getTotalLength();
        gsap.set(framePath, { strokeDasharray: len, strokeDashoffset: len });
        bienvenidaTl.to(
          framePath,
          { strokeDashoffset: 0, duration: 0.9, ease: 'power3.out', clearProps: 'strokeDasharray,strokeDashoffset' },
          0
        );
      }

      if (letterPath && typeof letterPath.getTotalLength === 'function') {
        const len = letterPath.getTotalLength();
        gsap.set(letterPath, { strokeDasharray: len, strokeDashoffset: len });
        bienvenidaTl.to(
          letterPath,
          { strokeDashoffset: 0, duration: 0.72, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' },
          0.16
        );
      }

      if (sparkDot) {
        bienvenidaTl.from(
          sparkDot,
          { scale: 0, opacity: 0, transformOrigin: 'center center', duration: 0.48, ease: 'back.out(2.2)', clearProps: 'transform,opacity' },
          0.38
        );
      }

      if (reveals.length) {
        bienvenidaTl.from(
          reveals,
          { opacity: 0, y: 20, duration: 0.6, stagger: 0.08, ease: 'expo.out', clearProps: 'opacity,transform' },
          0.06
        );
      }

      if (ruleEl) {
        bienvenidaTl.from(
          ruleEl,
          { scaleX: 0, duration: 0.56, ease: 'expo.out', clearProps: 'transform' },
          0.08
        );
      }

      if (statementEl) {
        bienvenidaTl.from(
          statementEl,
          { opacity: 0, y: 24, duration: 0.7, ease: 'expo.out', clearProps: 'opacity,transform' },
          0.14
        );
      }

      if (siUnderlineEl) {
        bienvenidaTl.from(
          siUnderlineEl,
          { scaleX: 0, duration: 0.52, ease: 'expo.out', clearProps: 'transform' },
          0.46
        );
      }

      // Scrubbed vertical architectural hairline synced with scroll depth
      if (dividerProgress) {
        gsap.fromTo(
          dividerProgress,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: bienvenidaSection,
              start: 'top 76%',
              end: 'bottom 58%',
              scrub: 0.45,
            },
          }
        );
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

        if (type === 'title') {
          // Título que se descubre de abajo hacia arriba
          sectionTl.fromTo(
            el,
            { clipPath: 'inset(0% -4% 100% -4%)', y: 26 },
            { clipPath: 'inset(-10% -4% -20% -4%)', y: 0, duration: 1, ease: 'power3.out', clearProps: 'clipPath,transform' },
            delay
          );
        } else if (type === 'line-draw') {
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
              duration: type === 'slide-up' || type === 'quote-rise' ? 0.95 : 0.8,
              ease: 'power3.out',
              clearProps: 'opacity,transform',
            },
            delay
          );
        }
      });

      // La palabra de cierre se enfoca al final, como la frase de portada
      const closingWord = section.querySelector('.cierre-foco');
      if (closingWord) {
        sectionTl.fromTo(
          closingWord,
          { opacity: 0, filter: 'blur(12px)' },
          { opacity: 1, filter: 'blur(0px)', duration: 1.4, ease: 'power2.out', clearProps: 'opacity,filter' },
          0.8
        );
      }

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

    // Fotos de servicios: se descubren con un leve acercamiento
    gsap.utils.toArray('#servicios article img').forEach((img) => {
      gsap.fromTo(
        img,
        { clipPath: 'inset(0% 0% 100% 0%)', scale: 1.08 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.1,
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
          scrollTrigger: { trigger: img.parentElement, start: 'top 85%', once: true },
        }
      );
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
  const toggleAutoplayBtn = document.getElementById('carousel-toggle-autoplay');
  const pauseIcon = document.getElementById('carousel-icon-pause');
  const playIcon = document.getElementById('carousel-icon-play');
  const currentCounter = document.getElementById('carousel-current');
  const totalCounter = document.getElementById('carousel-total');
  const contextLabel = document.getElementById('carousel-context');
  const quoteMark = document.getElementById('carousel-quote-mark');
  const meterBar = document.getElementById('carousel-meter');

  if (slides.length < 2) return;
  if (totalCounter) {
    totalCounter.textContent = String(slides.length).padStart(2, '0');
  }

  // Cada voz queda en pantalla según el largo de la cita (entre 8 y 16 segundos)
  const autoplaySeconds = (index) => {
    const words = slides[index]?.querySelector('blockquote')?.textContent.trim().split(/\s+/).length || 0;
    return Math.min(16, Math.max(8, words * 0.3));
  };
  const reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReduced = reducedMotionMql.matches;

  // La foto activa se acerca muy despacio mientras se lee la cita
  const zoomPhoto = (index, delay = 0) => {
    const img = deckCards[index]?.querySelector('img');
    if (!img || prefersReduced) return;
    gsap.fromTo(img, { scale: 1 }, { scale: 1.09, duration: autoplaySeconds(index) + 1, delay, ease: 'sine.out', overwrite: true });
  };
  const resetPhoto = (index) => {
    const img = deckCards[index]?.querySelector('img');
    if (img) gsap.to(img, { scale: 1, duration: 0.6, ease: 'power2.out', overwrite: true });
  };

  let activeIndex = 0;
  let isTransitioning = false;
  let activeSlideTl = null;
  let progressTimeline = null;
  let isInViewport = false;
  let isUserPaused = false;
  let isManualPaused = false;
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
      tab.classList.toggle('text-ink', isCurrent);
      tab.classList.toggle('text-muted', !isCurrent);
      tab.classList.toggle('hover:text-ink', !isCurrent);

      const num = tab.querySelector('[data-tab-num]');
      if (num) {
        num.classList.toggle('text-gold-ink', isCurrent);
        num.classList.toggle('text-olive-ink', !isCurrent);
        num.classList.toggle('group-hover:text-gold-ink', !isCurrent);
      }

      const bar = tab.querySelector('[data-tab-progress]');
      if (bar) {
        gsap.killTweensOf(bar);
        gsap.set(bar, { scaleX: isCurrent && (prefersReduced || isManualPaused) ? 1 : 0 });
      }
    });

    if (meterBar) {
      gsap.killTweensOf(meterBar);
      gsap.set(meterBar, { scaleX: prefersReduced || isManualPaused ? 1 : 0 });
    }

    if (currentCounter) {
      currentCounter.textContent = String(index + 1).padStart(2, '0');
    }
  }

  function canRunAutoplay() {
    return (
      !prefersReduced &&
      !isManualPaused &&
      isInViewport &&
      !isUserPaused &&
      !isTransitioning &&
      state.activeView === 'landing' &&
      document.visibilityState === 'visible'
    );
  }

  function setIconLayerState(el, isVisible) {
    if (!el) return;
    el.classList.toggle('scale-100', isVisible);
    el.classList.toggle('opacity-100', isVisible);
    el.classList.toggle('blur-[0px]', isVisible);
    el.classList.toggle('scale-[0.25]', !isVisible);
    el.classList.toggle('opacity-0', !isVisible);
    el.classList.toggle('blur-[4px]', !isVisible);
  }

  function updateAutoplayToggleUI() {
    if (!toggleAutoplayBtn) return;
    toggleAutoplayBtn.classList.toggle('hidden', prefersReduced);
    if (prefersReduced) return;
    toggleAutoplayBtn.setAttribute('aria-pressed', String(isManualPaused));
    toggleAutoplayBtn.setAttribute(
      'aria-label',
      isManualPaused
        ? 'Reanudar rotación automática de testimonios'
        : 'Pausar rotación automática de testimonios'
    );
    setIconLayerState(pauseIcon, !isManualPaused);
    setIconLayerState(playIcon, isManualPaused);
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
        duration: autoplaySeconds(index),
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
      activeSlideTl.progress(1, false).kill();
      activeSlideTl = null;
      isTransitioning = false;
      // Si al cerrar la transición ya quedamos en el destino, no hay nada que mover
      if (nextIndex === activeIndex) return;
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
    const nextQuote = nextSlide.querySelector('blockquote');
    const nextRest = Array.from(nextParts).filter((part) => part !== nextQuote);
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
        activeSlideTl = null;
        isTransitioning = false;
        startAutoplayProgress(activeIndex);
      },
    });
    activeSlideTl = tl;

    // Tactile 4-card GSAP print-deck fan shuffle (faster exit than arrival)
    if (currentCard && nextCard) {
      resetPhoto(prevIndex);
      zoomPhoto(nextIndex, 0.14);

      // Outgoing front card swings cleanly out of the stack
      tl.to(
        currentCard,
        {
          x: deckSwing,
          y: -10,
          rotation: direction >= 0 ? -4 : 4,
          scale: 0.96,
          duration: 0.18,
          ease: 'power2.out',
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
    }

    // Outgoing quote exits quickly
    tl.to(
      currentParts,
      {
        opacity: 0,
        y: -10,
        x: -travel * 0.4,
        duration: 0.15,
        stagger: 0.03,
        ease: 'power2.out',
      },
      0
    );

    if (contextLabel) {
      tl.to(
        contextLabel,
        {
          opacity: 0,
          y: -4,
          duration: 0.15,
          ease: 'power2.out',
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
    if (nextQuote) {
      // La cita entra desenfocada y se va enfocando, como la frase de portada
      tl.fromTo(
        nextQuote,
        { opacity: 0, filter: 'blur(14px)' },
        { opacity: 1, y: 0, x: 0, filter: 'blur(0px)', duration: 1.2, ease: 'power2.out', immediateRender: false },
        0.26
      );
    }

    tl.to(
      nextRest,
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

  // Primera cita: se enfoca cuando la sección entra en pantalla
  if (!prefersReduced) {
    const firstQuote = slides[0].querySelector('blockquote');
    const intro = firstQuote
      ? gsap.fromTo(
          firstQuote,
          { opacity: 0, filter: 'blur(14px)' },
          { opacity: 1, filter: 'blur(0px)', duration: 1.4, ease: 'power2.out', paused: true, clearProps: 'opacity,filter' }
        )
      : null;
    ScrollTrigger.create({
      trigger: carousel,
      start: 'top 70%',
      once: true,
      onEnter: () => {
        intro?.play();
        if (activeIndex === 0) zoomPhoto(0);
      },
    });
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
  if (toggleAutoplayBtn) {
    toggleAutoplayBtn.addEventListener('click', () => {
      isManualPaused = !isManualPaused;
      updateAutoplayToggleUI();
      if (isManualPaused) {
        if (progressTimeline) progressTimeline.pause();
      } else {
        syncAutoplayState();
      }
    });
  }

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

  // Keep deck offsets responsive on resize (rAF-throttled & tier-gated)
  let lastDeckTier = window.innerWidth >= 640 ? 2 : window.innerWidth >= 400 ? 1 : 0;
  let deckResizeRafId = 0;
  window.addEventListener(
    'resize',
    () => {
      if (deckResizeRafId) return;
      deckResizeRafId = requestAnimationFrame(() => {
        deckResizeRafId = 0;
        const nextTier = window.innerWidth >= 640 ? 2 : window.innerWidth >= 400 ? 1 : 0;
        if (nextTier !== lastDeckTier) {
          lastDeckTier = nextTier;
          if (!isTransitioning) applyDeckStaticPoses(activeIndex);
        }
      });
    },
    { passive: true }
  );

  // Initial pose & offscreen-aware autoplay lifecycle
  applyDeckStaticPoses(0);
  updateTabsUI(0);
  updateAutoplayToggleUI();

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

  reducedMotionMql.addEventListener('change', (event) => {
    prefersReduced = event.matches;
    if (prefersReduced && progressTimeline) {
      progressTimeline.kill();
      progressTimeline = null;
    }
    updateTabsUI(activeIndex);
    updateAutoplayToggleUI();
    syncAutoplayState();
  });
}

/* ==========================================================================
   Servicios · Selector de ámbitos (Empresas / Educativo / SuperW) + Niveles
   ========================================================================== */
function bindAccessibleTabs({ tabSelector, panelSelector, tabAttr, panelAttr, onAfterActivate }) {
  const tabs = Array.from(document.querySelectorAll(tabSelector));
  const panels = Array.from(document.querySelectorAll(panelSelector));
  if (!tabs.length || !panels.length) return null;

  const activate = (key, options = {}) => {
    const { animate = true, focusTab = false, refreshTriggers = true } = options;
    const activeTab = tabs.find((tab) => tab.getAttribute(tabAttr) === key) || tabs[0];
    const resolvedKey = activeTab.getAttribute(tabAttr);

    tabs.forEach((tab) => {
      const isSelected = tab === activeTab;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    let activePanel = null;
    panels.forEach((panel) => {
      const isMatch = panel.getAttribute(panelAttr) === resolvedKey;
      panel.hidden = !isMatch;
      if (isMatch) activePanel = panel;
    });

    if (focusTab) {
      activeTab.focus({ preventScroll: true });
    }

    if (activePanel && animate) {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gsap.killTweensOf(activePanel);
      if (prefersReduced) {
        gsap.set(activePanel, { clearProps: 'opacity,transform' });
      } else {
        gsap.fromTo(
          activePanel,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          },
        );
      }
    }

    if (typeof onAfterActivate === 'function') {
      onAfterActivate(activePanel, resolvedKey);
    }

    if (refreshTriggers && typeof ScrollTrigger !== 'undefined') {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute(tabAttr);
      if (key) activate(key, { animate: true });
    });

    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }
      if (nextIndex === null) return;
      event.preventDefault();
      const nextKey = tabs[nextIndex].getAttribute(tabAttr);
      if (nextKey) activate(nextKey, { animate: true, focusTab: true });
    });
  });

  return activate;
}

function initServiciosTabs() {
  activateServiciosAmbitoFn = bindAccessibleTabs({
    tabSelector: '[data-ambito-tab]',
    panelSelector: '[data-ambito-panel]',
    tabAttr: 'data-ambito-tab',
    panelAttr: 'data-ambito-panel',
    onAfterActivate: (activePanel, resolvedKey) => {
      if (!activePanel) return;
      // Ensure any cards inside the newly visible panel are fully legible
      const hiddenCards = activePanel.querySelectorAll('[data-card-item]');
      if (hiddenCards.length) {
        gsap.set(hiddenCards, { opacity: 1, y: 0, clearProps: 'transform' });
      }
      const activeTab = document.querySelector(`[data-ambito-tab="${resolvedKey}"]`);
      if (
        activeTab &&
        window.matchMedia('(max-width: 639.98px)').matches &&
        typeof activeTab.scrollIntoView === 'function'
      ) {
        activeTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    },
  });

  bindAccessibleTabs({
    tabSelector: '[data-edu-level-tab]',
    panelSelector: '[data-edu-level-panel]',
    tabAttr: 'data-edu-level-tab',
    panelAttr: 'data-edu-level-panel',
  });

  const initialHashKey = AMBITO_HASH_TO_KEY[(window.location.hash || '').slice(1)];
  if (initialHashKey && typeof activateServiciosAmbitoFn === 'function') {
    activateServiciosAmbitoFn(initialHashKey, { animate: false, refreshTriggers: false });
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
  initServiciosTabs();
  setSelectedService(state.selectedService);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

/* "Conversemos" del menú: se oculta mientras el botón de la portada está a la vista */
(() => {
  const headerCta = document.querySelector('#site-header [data-go-contact]');
  const heroCtas = document.querySelector('#inicio .hero-ctas');
  if (!headerCta || !heroCtas || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(
    ([entry]) => headerCta.classList.toggle('header-cta-hidden', entry.isIntersecting),
    { rootMargin: '-72px 0px 0px 0px' }
  ).observe(heroCtas);
})();

/* Menú: enlaces al borde derecho mientras no está el botón, y subrayado que se desliza */
(() => {
  const nav = document.querySelector('#site-header .header-nav');
  const cta = document.querySelector('#site-header [data-go-contact]');
  if (!nav || !cta) return;
  const links = Array.from(nav.querySelectorAll('[data-nav-link]'));
  const line = document.createElement('span');
  line.className = 'nav-indicator';
  line.setAttribute('aria-hidden', 'true');
  nav.appendChild(line);

  const sync = () => {
    const gap = parseFloat(getComputedStyle(nav.parentElement).columnGap) || 0;
    const shift = cta.classList.contains('header-cta-hidden') ? cta.offsetWidth + gap : 0;
    nav.style.transform = `translateX(${shift}px)`;
    const active = links.find((link) => link.classList.contains('is-active'));
    line.style.opacity = active ? '1' : '0';
    if (active) {
      line.style.width = `${active.offsetWidth}px`;
      line.style.translate = `${active.offsetLeft}px 0`;
    }
  };

  const observer = new MutationObserver(sync);
  [cta, ...links].forEach((el) => observer.observe(el, { attributes: true, attributeFilter: ['class'] }));
  window.addEventListener('resize', sync);
  document.fonts?.ready.then(sync);
  sync();
  requestAnimationFrame(() => nav.classList.add('is-ready'));
})();

/* Servicios · desplegables: abiertos en pantallas anchas, cerrados en celular */
(() => {
  const wide = window.matchMedia('(min-width: 768px)').matches;
  document.querySelectorAll('#servicios .servicios-fold').forEach((fold) => {
    fold.open = wide;
  });
})();
