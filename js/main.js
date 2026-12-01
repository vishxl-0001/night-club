/**
 * Subtle warm champagne-gold dust particles in ambient canvas.
 */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const count = window.innerWidth < 768 ? 22 : 42;
  const palette = ['rgba(212, 175, 55, 0.55)', 'rgba(235, 213, 167, 0.45)', 'rgba(184, 29, 70, 0.35)'];

  const motes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.6 + 0.6,
    color: palette[Math.floor(Math.random() * palette.length)],
    vx: (Math.random() - 0.5) * 0.22,
    vy: -Math.random() * 0.35 - 0.12,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.015 + 0.008
  }));

  function render() {
    ctx.clearRect(0, 0, width, height);
    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      m.phase += m.speed;

      if (m.y < -10) {
        m.y = height + 10;
        m.x = Math.random() * width;
      }
      if (m.x < -10) m.x = width + 10;
      if (m.x > width + 10) m.x = -10;

      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(m.phase) * 0.25;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(render);
  }

  render();
}

/**
 * Navigation bar scroll state and mobile menu drawer.
 */
function initNavigation() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navbar = document.querySelector('.navbar');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('active');
      toggleBtn.setAttribute('aria-expanded', String(open));
    });

    navLinks.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}

/**
 * Interactive cute mascot concierge greetings.
 */
function initMascotWidget() {
  const widget = document.querySelector('.mascot-widget');
  if (!widget) return;

  const tips = [
    'Discreción absoluta, respeto y ambiente selecto.',
    '¿Primera visita? Nuestro equipo te recibe y guía en puerta.',
    'Jacuzzi climatizado, suites privadas y coctelería VIP.',
    'Reserva tu lista de fin de semana por WhatsApp.'
  ];
  let index = 0;

  widget.addEventListener('click', () => {
    index = (index + 1) % tips.length;
    const msgEl = widget.querySelector('.mascot-msg');
    if (msgEl) {
      msgEl.textContent = tips[index];
    }
    widget.classList.toggle('expanded');
  });
}

/**
 * Smooth entrance reveal with guaranteed fallback visibility.
 */
function initScrollReveal() {
  const targets = document.querySelectorAll('.facility-card, .rule-box, .schedule-card, .review-card');
  if (!targets.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.05, rootMargin: '80px 0px 80px 0px' }
  );

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 60) {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    } else {
      el.classList.add('reveal-target');
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      observer.observe(el);
    }
  }
}

/**
 * Curated local HD photo gallery with category filtering and keyboard lightbox.
 */
function initGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.querySelector('.lightbox-close');
  const prevBtn = document.querySelector('.lightbox-prev');
  const nextBtn = document.querySelector('.lightbox-next');

  let allItems = [];
  let visibleItems = [];
  let currentIndex = 0;

  function showLightboxAt(idx) {
    if (!visibleItems.length || !lightbox || !lightboxImg) return;
    currentIndex = (idx + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    if (lightboxCaption) {
      lightboxCaption.textContent = `${item.label} — ${item.caption} (${currentIndex + 1} / ${visibleItems.length})`;
    }
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderGallery(filter) {
    visibleItems = filter === 'all' ? allItems : allItems.filter((item) => item.category === filter);
    grid.innerHTML = '';

    visibleItems.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'gallery-item';
      card.innerHTML = `
        <img src="${item.src}" alt="${item.caption}" loading="lazy">
        <div class="gallery-item-overlay">
          <span class="gallery-cat-label">${item.label}</span>
          <span class="gallery-caption">${item.caption}</span>
        </div>
      `;
      card.addEventListener('click', () => showLightboxAt(idx));
      grid.appendChild(card);
    });
  }

  fetch('data/media.json')
    .then((res) => res.json())
    .then((data) => {
      allItems = data.gallery || [];
      renderGallery('all');

      document.querySelectorAll('.gallery-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.gallery-filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          renderGallery(btn.getAttribute('data-filter'));
        });
      });
    })
    .catch((err) => console.error('Error al cargar la galería:', err));

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => showLightboxAt(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showLightboxAt(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightboxAt(currentIndex - 1);
    if (e.key === 'ArrowRight') showLightboxAt(currentIndex + 1);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initAmbientCanvas();
  initNavigation();
  initMascotWidget();
  initScrollReveal();
  initGallery();
});
