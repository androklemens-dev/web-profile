// Mobile Menu Toggle
const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

function closeMobileMenu() {
  if (!mobileMenu || !menuBtn) return;
  mobileMenu.classList.add('hidden');
  menuBtn.setAttribute('aria-expanded', 'false');
}

if (menuBtn && mobileMenu) {
  menuBtn.setAttribute('aria-expanded', 'false');

  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = mobileMenu.classList.toggle('hidden');
    menuBtn.setAttribute('aria-expanded', String(!isHidden));
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('click', (e) => {
    if (!mobileMenu.classList.contains('hidden') && !mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });
}

// Copy to Clipboard with Toast Notification
let toastTimer = null;

function copyText(text, message) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(message);
    }).catch(() => fallbackCopyText(text, message));
  } else {
    fallbackCopyText(text, message);
  }
}

function fallbackCopyText(text, message) {
  const temp = document.createElement('input');
  temp.value = text;
  temp.style.position = 'fixed';
  temp.style.opacity = '0';
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  document.body.removeChild(temp);
  showToast(message);
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  if (!toast || !toastMessage) return;

  if (toastTimer) {
    clearTimeout(toastTimer);
  }

  toastMessage.textContent = msg;
  toast.classList.remove('hidden');
  toast.classList.add('flex');

  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('flex');
  }, 2600);
}

// Preferences
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const supportsFinePointer = window.matchMedia('(pointer: fine)').matches;

// Stagger Delay Setup for Timeline Items & Skill Badges
(function initStaggerDelays() {
  document.querySelectorAll('.timeline-item').forEach((item, idx) => {
    item.style.transitionDelay = `${idx * 75}ms`;
  });

  document.querySelectorAll('#keahlian .grid > div').forEach(group => {
    group.querySelectorAll('.skill-badge').forEach((badge, idx) => {
      badge.style.transitionDelay = `${idx * 40}ms`;
    });
  });
})();

// Intersection Observer for Scroll Reveal
const revealElements = document.querySelectorAll('.reveal');

function revealVisibleNow(observer) {
  revealElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('active');
      if (observer) observer.unobserve(el);
    }
  });
}

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach(el => el.classList.add('active'));
} else {
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '0px 0px -32px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => revealVisibleNow(revealObserver));
  } else {
    revealVisibleNow(revealObserver);
  }
}

// Scroll Progress Bar
(function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  let ticking = false;

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
    bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateProgress);
    }
  }, { passive: true });

  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();
})();

// Active Navbar Highlight (Scroll-Spy)
(function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  if (!navLinks.length) return;

  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function setActiveLink(id) {
    navLinks.forEach(link => {
      const match = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', match);
    });
  }

  function updateActive() {
    const scrollPos = (window.scrollY || document.documentElement.scrollTop) + 140;
    let currentId = '';

    sections.forEach(section => {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    });

    if (currentId) {
      setActiveLink(currentId);
    } else {
      navLinks.forEach(link => link.classList.remove('is-active'));
    }
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();

// Spotlight Glow Follow on Cards (Fine Pointer Only)
(function initSpotlightCards() {
  if (!supportsFinePointer || prefersReducedMotion) return;

  document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x.toFixed(1)}px`);
      card.style.setProperty('--my', `${y.toFixed(1)}px`);
      card.style.setProperty('--spotlight-opacity', '1');
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--spotlight-opacity', '0');
    });
  });
})();

// Subtle 3D Tilt on Profile Photo (Fine Pointer Only)
(function initPhotoTilt() {
  if (!supportsFinePointer || prefersReducedMotion) return;

  const card = document.querySelector('.photo-tilt');
  if (!card) return;

  const maxTilt = 5;
  const damping = 0.12;
  let targetRX = 0;
  let targetRY = 0;
  let currentRX = 0;
  let currentRY = 0;
  let rafId = null;

  function animate() {
    currentRX += (targetRX - currentRX) * damping;
    currentRY += (targetRY - currentRY) * damping;
    card.style.transform = `rotateX(${currentRX.toFixed(2)}deg) rotateY(${currentRY.toFixed(2)}deg)`;

    if (Math.abs(targetRX - currentRX) > 0.03 || Math.abs(targetRY - currentRY) > 0.03) {
      rafId = requestAnimationFrame(animate);
    } else {
      currentRX = targetRX;
      currentRY = targetRY;
      card.style.transform = `rotateX(${targetRX}deg) rotateY(${targetRY}deg)`;
      rafId = null;
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(animate);
  }

  function resetTilt() {
    targetRX = 0;
    targetRY = 0;
    startLoop();
  }

  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    targetRX = -py * (maxTilt * 2);
    targetRY = px * (maxTilt * 2);
    startLoop();
  });

  card.addEventListener('pointerleave', resetTilt);
  card.addEventListener('pointercancel', resetTilt);
  window.addEventListener('blur', resetTilt);
})();

// Magnetic Button Effect (Subtle Pull, Fine Pointer Only)
(function initMagneticButtons() {
  if (!supportsFinePointer || prefersReducedMotion) return;

  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    const inner = btn.querySelector('.magnetic-inner');
    const parsed = parseFloat(btn.dataset.strength);
    const strength = Number.isFinite(parsed) ? parsed : 0.18;
    const innerRatio = 0.35;
    const damping = 0.14;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    function applyTransform(x, y) {
      btn.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (inner) {
        inner.style.transform = `translate3d(${(x * innerRatio).toFixed(2)}px, ${(y * innerRatio).toFixed(2)}px, 0)`;
      }
    }

    function animate() {
      currentX += (targetX - currentX) * damping;
      currentY += (targetY - currentY) * damping;
      applyTransform(currentX, currentY);

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(animate);
      } else {
        currentX = targetX;
        currentY = targetY;
        applyTransform(targetX, targetY);
        rafId = null;
      }
    }

    function startLoop() {
      if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    }

    function resetPosition() {
      targetX = 0;
      targetY = 0;
      startLoop();
    }

    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      targetX = relX * strength;
      targetY = relY * strength;
      startLoop();
    });

    btn.addEventListener('pointerleave', resetPosition);
    btn.addEventListener('pointercancel', resetPosition);
    window.addEventListener('blur', resetPosition);
  });
})();
