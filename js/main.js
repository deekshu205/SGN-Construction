/* Arboria Homes — Main JavaScript */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initStatsCounter();
  initCircularGallery();
  initHouseNavigation();
  initTimeline();
  initTestimonialCarousel();
  initFAQ();
  initContactForm();
  initFloatCallButton();
});

/* ---- Navbar ---- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

/* ---- Scroll Animations ---- */
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.fade-in, .service-card, .project-card').forEach(el => {
    observer.observe(el);
  });
}

/* ---- Stats Counter ---- */
function initStatsCounter() {
  // Sync Homes Built with admin data (15 baseline + completed projects)
  const homesBuiltEl = document.getElementById('homesBuiltStat');
  if (homesBuiltEl) {
    try {
      const stored = JSON.parse(localStorage.getItem('arboria_enquiries_v2') || '[]');
      const doneCount = Array.isArray(stored) 
        ? stored.filter(e => (e.followupStatus || '').toLowerCase() === 'done').length 
        : 0;
      homesBuiltEl.dataset.target = 15 + doneCount;
    } catch (e) {
      homesBuiltEl.dataset.target = 15;
    }
  }

  const stats = document.querySelectorAll('.stat-number');
  let animated = false;

  const observer = new IntersectionObserver(
    entries => {
      if (entries[0].isIntersecting && !animated) {
        animated = true;
        stats.forEach(stat => {
          const target = parseInt(stat.dataset.target, 10);
          animateCounter(stat, target);
        });
      }
    },
    { threshold: 0.5 }
  );

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) observer.observe(heroStats);
}

function animateCounter(el, target) {
  const duration = 2000;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

/* ---- Interactive House ---- */
const roomData = {
  roof: {
    icon: '🏛️',
    title: 'Architectural Design',
    desc: 'Stunning rooflines and structural forms that define your home\'s character.',
    panel: 'panel-roof'
  },
  living: {
    icon: '🛋️',
    title: 'Interior Design',
    desc: 'Curated interiors with premium materials and bespoke furniture.',
    panel: 'panel-living'
  },
  kitchen: {
    icon: '🍳',
    title: 'Modular Kitchen',
    desc: 'State-of-the-art kitchens with smart storage and premium appliances.',
    panel: 'panel-kitchen'
  },
  bedroom: {
    icon: '🛏️',
    title: 'Bedroom Design',
    desc: 'Serene retreats with custom wardrobes and luxurious finishes.',
    panel: 'panel-bedroom'
  },
  bathroom: {
    icon: '🚿',
    title: 'Bathroom Design',
    desc: 'Spa-inspired bathrooms with premium fixtures and natural stone.',
    panel: 'panel-bathroom'
  },
  garden: {
    icon: '🌿',
    title: 'Landscaping',
    desc: 'Lush gardens and outdoor living spaces that extend your home.',
    panel: 'panel-garden'
  },
  garage: {
    icon: '🚗',
    title: 'Parking Design',
    desc: 'Smart parking with covered carports and EV charging integration.',
    panel: 'panel-garage'
  },
  foundation: {
    icon: '🏗️',
    title: 'Construction Process',
    desc: 'Built on solid foundations with rigorous construction methodology.',
    panel: 'panel-foundation'
  }
};

function initHouseNavigation() {
  const parts = document.querySelectorAll('.house-part');
  const detailIcon = document.getElementById('detailIcon');
  const detailTitle = document.getElementById('detailTitle');
  const detailDesc = document.getElementById('detailDesc');
  const tooltip = document.getElementById('houseTooltip');
  const houseIllustration = document.getElementById('houseIllustration');

  parts.forEach(part => {
    const room = part.dataset.room;

    part.addEventListener('mouseenter', e => {
      const data = roomData[room];
      if (data && tooltip) {
        tooltip.textContent = data.title;
        tooltip.classList.add('show');
      }
    });

    part.addEventListener('mousemove', e => {
      if (!tooltip) return;
      const rect = houseIllustration.getBoundingClientRect();
      tooltip.style.left = `${e.clientX - rect.left + 12}px`;
      tooltip.style.top = `${e.clientY - rect.top - 30}px`;
    });

    part.addEventListener('mouseleave', () => {
      tooltip?.classList.remove('show');
    });

    part.addEventListener('click', () => selectRoom(room, parts));
    part.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectRoom(room, parts);
      }
    });
  });

  document.querySelectorAll('.panel-close').forEach(btn => {
    btn.addEventListener('click', closeAllPanels);
  });

  function selectRoom(room, allParts) {
    const data = roomData[room];
    if (!data) return;

    allParts.forEach(p => p.classList.remove('active'));
    document.querySelector(`[data-room="${room}"]`)?.classList.add('active');

    detailIcon.textContent = data.icon;
    detailTitle.textContent = data.title;
    detailDesc.textContent = data.desc;

    closeAllPanels();
    const panel = document.getElementById(data.panel);
    if (panel) {
      panel.classList.add('open');
      setTimeout(() => {
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  }
}

function closeAllPanels() {
  document.querySelectorAll('.room-panel').forEach(p => p.classList.remove('open'));
}

/* ---- Timeline ---- */
function initTimeline() {
  const steps = document.querySelectorAll('.timeline-step');
  const progress = document.getElementById('timelineProgress');
  let currentStep = 0;

  const observer = new IntersectionObserver(
    entries => {
      if (entries[0].isIntersecting) startTimelineAnimation();
    },
    { threshold: 0.3 }
  );

  const section = document.querySelector('.timeline-section');
  if (section) observer.observe(section);

  function startTimelineAnimation() {
    const interval = setInterval(() => {
      if (currentStep >= steps.length) {
        clearInterval(interval);
        return;
      }
      steps.forEach((s, i) => s.classList.toggle('active', i <= currentStep));
      if (progress) {
        progress.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
      }
      currentStep++;
    }, 800);
  }
}

/* ---- Testimonial Carousel ---- */
function initTestimonialCarousel() {
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.getElementById('testimonialPrev');
  const nextBtn = document.getElementById('testimonialNext');
  const dotsContainer = document.getElementById('testimonialDots');
  let current = 0;
  let autoplay;

  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = `carousel-dot${i === 0 ? ' active' : ''}`;
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer?.appendChild(dot);
  });

  const dots = dotsContainer?.querySelectorAll('.carousel-dot');

  function goTo(index) {
    cards[current]?.classList.remove('active');
    dots?.[current]?.classList.remove('active');
    current = (index + cards.length) % cards.length;
    cards[current]?.classList.add('active');
    dots?.[current]?.classList.add('active');
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));

  function startAutoplay() {
    autoplay = setInterval(() => goTo(current + 1), 5000);
  }

  function stopAutoplay() {
    clearInterval(autoplay);
  }

  startAutoplay();
  document.querySelector('.testimonial-carousel')?.addEventListener('mouseenter', stopAutoplay);
  document.querySelector('.testimonial-carousel')?.addEventListener('mouseleave', startAutoplay);
}

/* ---- FAQ Accordion ---- */
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    question?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ---- Contact Form ---- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const modal = document.getElementById('successModal');
  const modalClose = document.getElementById('modalClose');

  form?.addEventListener('submit', e => {
    e.preventDefault();

    const formData = {
      id: Date.now(),
      name: document.getElementById('fullName')?.value,
      phone: document.getElementById('phone')?.value,
      email: document.getElementById('email')?.value,
      city: document.getElementById('city')?.value,
      plotLocation: document.getElementById('plotLocation')?.value,
      plotSize: document.getElementById('contactPlotSize')?.value,
      budget: document.getElementById('contactBudget')?.value,
      constructionType: document.getElementById('contactConstructionType')?.value,
      startDate: document.getElementById('startDate')?.value,
      message: document.getElementById('message')?.value,
      quote: 'new',
      followupStatus: 'Pending',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      submittedAt: new Date().toISOString()
    };

    const enquiries = JSON.parse(localStorage.getItem('arboria_enquiries_v2') || '[]');
    enquiries.unshift(formData); // Add new enquiry to the beginning
    localStorage.setItem('arboria_enquiries_v2', JSON.stringify(enquiries));

    form.reset();
    modal?.classList.add('show');
  });

  modalClose?.addEventListener('click', () => modal?.classList.remove('show'));
  modal?.addEventListener('click', e => {
    if (e.target === modal) modal.classList.remove('show');
  });
}

/* ---- Floating Call Button Copy Handler ---- */
function initFloatCallButton() {
  const callBtn = document.getElementById('floatCallBtn');
  if (!callBtn) return;

  // Create toast notification element
  const toast = document.createElement('div');
  toast.className = 'copy-toast';
  toast.innerHTML = '<span>📋</span> <span>Phone number copied: <strong>+91 9972792652</strong></span>';
  document.body.appendChild(toast);

  let toastTimer = null;

  callBtn.addEventListener('click', (e) => {
    e.preventDefault();

    // Prioritize phone from the input placeholder / contact info
    const phoneInput = document.getElementById('phone');
    const phoneToCopy = (phoneInput && phoneInput.placeholder) ? phoneInput.placeholder.trim() : '+91 9972792652';

    const copySuccess = () => {
      clearTimeout(toastTimer);
      toast.classList.add('show');
      toastTimer = setTimeout(() => {
        toast.classList.remove('show');
      }, 2500);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(phoneToCopy)
        .then(copySuccess)
        .catch(() => fallbackCopy(phoneToCopy, copySuccess));
    } else {
      fallbackCopy(phoneToCopy, copySuccess);
    }
  });

  function fallbackCopy(text, callback) {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand('copy');
      if (callback) callback();
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
    document.body.removeChild(tempInput);
  }
}

/* ---- Endless Circular 3D Rotating Gallery ---- */
function initCircularGallery() {
  const stage = document.getElementById('circularGalleryStage');
  const carousel = document.getElementById('circularGalleryCarousel');
  const btnPrev = document.getElementById('btnGalleryPrev');
  const btnNext = document.getElementById('btnGalleryNext');
  const btnToggle = document.getElementById('btnGalleryToggle');
  const toggleIcon = document.getElementById('galleryToggleIcon');
  const toggleText = document.getElementById('galleryToggleText');
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  if (!carousel || !stage) return;

  let currentAngle = 0;
  let isRotating = true;
  let isDragging = false;
  let startX = 0;
  let startAngle = 0;
  let hasMoved = false;
  const rotationSpeed = 0.05; // Ultra-slow, serene cinematic rotation speed

  function updateTransform() {
    carousel.style.transform = `rotateY(${currentAngle}deg)`;
  }

  function loop() {
    if (isRotating && !isDragging) {
      currentAngle -= rotationSpeed;
      if (currentAngle <= -360) currentAngle += 360;
      updateTransform();
    }
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);

  // Drag interaction (Mouse & Touch)
  function handlePointerDown(e) {
    isDragging = true;
    hasMoved = false;
    startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    startAngle = currentAngle;
    carousel.style.transition = 'none';
  }

  function handlePointerMove(e) {
    if (!isDragging) return;
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const deltaX = currentX - startX;
    if (Math.abs(deltaX) > 5) hasMoved = true;
    currentAngle = startAngle + deltaX * 0.35;
    updateTransform();
  }

  function handlePointerUp() {
    if (!isDragging) return;
    isDragging = false;
    carousel.style.transition = 'transform 0.8s cubic-bezier(0.2, 0.9, 0.3, 1)';
  }

  stage.addEventListener('mousedown', handlePointerDown);
  window.addEventListener('mousemove', handlePointerMove);
  window.addEventListener('mouseup', handlePointerUp);

  stage.addEventListener('touchstart', handlePointerDown, { passive: true });
  window.addEventListener('touchmove', handlePointerMove, { passive: true });
  window.addEventListener('touchend', handlePointerUp);

  // Next & Prev controls
  btnNext?.addEventListener('click', () => {
    currentAngle -= 36;
    carousel.style.transition = 'transform 1.2s cubic-bezier(0.2, 0.9, 0.3, 1)';
    updateTransform();
  });

  btnPrev?.addEventListener('click', () => {
    currentAngle += 36;
    carousel.style.transition = 'transform 1.2s cubic-bezier(0.2, 0.9, 0.3, 1)';
    updateTransform();
  });

  // Pause / Play toggle
  btnToggle?.addEventListener('click', () => {
    isRotating = !isRotating;
    if (isRotating) {
      if (toggleIcon) toggleIcon.textContent = '⏸';
      if (toggleText) toggleText.textContent = 'Pause';
      btnToggle.classList.remove('active');
    } else {
      if (toggleIcon) toggleIcon.textContent = '▶';
      if (toggleText) toggleText.textContent = 'Play';
      btnToggle.classList.add('active');
    }
  });

  // Hover slow down / pause on hover
  carousel.addEventListener('mouseenter', () => {
    if (!isDragging) isRotating = false;
  });
  carousel.addEventListener('mouseleave', () => {
    if (btnToggle && !btnToggle.classList.contains('active')) {
      isRotating = true;
    }
  });

  // Lightbox click on cards
  const cards = carousel.querySelectorAll('.circular-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      if (hasMoved) return; // Ignore click if user was dragging
      const img = card.querySelector('img');
      const title = card.getAttribute('data-title') || '';
      const tag = card.getAttribute('data-tag') || '';
      if (img && lightbox && lightboxImg) {
        lightboxImg.src = img.src;
        if (lightboxCaption) {
          lightboxCaption.innerHTML = `<strong>${title}</strong> &mdash; <span>${tag}</span>`;
        }
        lightbox.classList.add('active');
      }
    });
  });

  lightboxClose?.addEventListener('click', () => {
    lightbox?.classList.remove('active');
  });

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.remove('active');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') lightbox?.classList.remove('active');
  });
}


