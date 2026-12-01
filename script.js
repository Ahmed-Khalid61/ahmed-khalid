(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const byId = (id) => document.getElementById(id);

  function dismissLoader() {
    const loader = byId('loader');
    if (!loader) return;

    const fill = byId('loader-bar-fill');
    const line = byId('loader-line');
    const logo = byId('loader-logo');
    const percent = byId('loader-percent');
    if (logo) logo.classList.add('reveal');
    if (line) line.classList.add('expand');
    if (fill) fill.style.width = '100%';

    let value = 0;
    const counter = window.setInterval(() => {
      value = Math.min(value + 10, 100);
      if (percent) percent.textContent = `LOADING ${value}%`;
      if (value === 100) window.clearInterval(counter);
    }, 35);

    window.setTimeout(() => {
      loader.style.transition = 'opacity 450ms ease, visibility 450ms ease';
      loader.style.opacity = '0';
      loader.style.visibility = 'hidden';
      loader.setAttribute('aria-hidden', 'true');

      const word = document.querySelector('.hero-title .word');
      const actions = byId('hero-actions');
      if (word) word.style.transform = 'translateY(0)';
      if (actions) actions.style.opacity = '1';
    }, reduceMotion ? 100 : 900);
  }

  function setupNavigation() {
    const nav = byId('navbar');
    const menu = byId('mobile-nav');

    const updateNav = () => {
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 30);
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });

    window.toggleMobileNav = () => {
      if (!menu) return;
      const isOpen = menu.classList.toggle('open');
      menu.setAttribute('aria-hidden', String(!isOpen));
      document.body.classList.toggle('mobile-menu-open', isOpen);
    };
    window.closeMobileNav = () => {
      if (!menu) return;
      menu.classList.remove('open');
      menu.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('mobile-menu-open');
    };

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') window.closeMobileNav();
    });
  }

  function setupReveals() {
    const revealItems = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger');
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('visible'));
      document.querySelectorAll('.skill-fill').forEach((bar) => { bar.style.width = `${bar.dataset.width || 0}%`; });
      document.querySelectorAll('.counter').forEach((counter) => { counter.textContent = counter.dataset.target || '0'; });
      return;
    }

    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const counter = entry.target;
        const target = Number(counter.dataset.target || 0);
        if (reduceMotion || target === 0) {
          counter.textContent = String(target);
        } else {
          const start = performance.now();
          const duration = Math.min(1500, 450 + target * 3);
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            counter.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
        observer.unobserve(counter);
      });
    }, { threshold: 0.45 });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.skill-fill').forEach((bar) => {
          bar.style.width = `${bar.dataset.width || 0}%`;
        });
        entry.target.querySelectorAll('.counter').forEach((counter) => counterObserver.observe(counter));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
    document.querySelectorAll('.skill-fill').forEach((bar) => {
      const section = bar.closest('#skills');
      if (section && !section.querySelector('.reveal')) {
        bar.style.width = `${bar.dataset.width || 0}%`;
      }
    });

    const skillSection = byId('skills');
    if (skillSection) {
      const skillObserver = new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        skillSection.querySelectorAll('.skill-fill').forEach((bar) => { bar.style.width = `${bar.dataset.width || 0}%`; });
        observer.disconnect();
      }, { threshold: 0.15 });
      skillObserver.observe(skillSection);
    }

    const achievementSection = byId('achievements');
    if (achievementSection) {
      const achievementObserver = new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        achievementSection.querySelectorAll('.counter').forEach((counter) => counterObserver.observe(counter));
        observer.disconnect();
      }, { threshold: 0.2 });
      achievementObserver.observe(achievementSection);
    }
  }

  function setupContactForm() {
    const form = byId('contact-form');
    const success = byId('form-success');
    if (!form) return;

    window.handleSubmit = (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      form.reset();
      form.hidden = true;
      if (success) success.style.display = 'block';
    };
  }

  function setupCursor() {
    const dot = byId('cursor');
    const follower = byId('cursor-follower');
    if (!finePointer || !dot || !follower) {
      if (dot) dot.hidden = true;
      if (follower) follower.hidden = true;
      return;
    }

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let followerX = x;
    let followerY = y;
    document.addEventListener('pointermove', (event) => { x = event.clientX; y = event.clientY; }, { passive: true });

    const move = () => {
      followerX += (x - followerX) * 0.16;
      followerY += (y - followerY) * 0.16;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      follower.style.left = `${followerX}px`;
      follower.style.top = `${followerY}px`;
      requestAnimationFrame(move);
    };
    requestAnimationFrame(move);

    document.querySelectorAll('a, button, input, textarea').forEach((target) => {
      target.addEventListener('pointerenter', () => { dot.style.transform = 'translate(-50%, -50%) scale(1.7)'; });
      target.addEventListener('pointerleave', () => { dot.style.transform = 'translate(-50%, -50%) scale(1)'; });
    });
  }

  function setupParticles() {
    const canvas = byId('particles-canvas');
    const context = canvas && canvas.getContext && canvas.getContext('2d');
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let particles = [];
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(34, Math.round(width / 40));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.4 + 0.35,
        speed: Math.random() * 0.16 + 0.04,
        alpha: Math.random() * 0.35 + 0.08
      }));
    };
    const draw = () => {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        if (!reduceMotion) particle.y -= particle.speed;
        if (particle.y < -4) particle.y = height + 4;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(129, 204, 255, ${particle.alpha})`;
        context.fill();
      });
      if (!reduceMotion) requestAnimationFrame(draw);
    };
    resize();
    draw();
    window.addEventListener('resize', resize, { passive: true });
  }

  function initialize() {
    setupNavigation();
    setupReveals();
    setupContactForm();
    setupCursor();
    setupParticles();
    dismissLoader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
