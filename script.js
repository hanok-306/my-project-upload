/* ============================================================
   EVENTARA — EVENT MANAGEMENT WEBSITE
   script.js — Main JavaScript
   ============================================================ */

'use strict';

/* ── Dark Mode Toggle ─────────────────────────────────────── */
(function initDarkMode() {
  const toggleBtn = document.getElementById('darkModeToggle');
  const body      = document.body;
  const saved     = localStorage.getItem('eventara-theme');

  if (saved === 'light') {
    body.classList.add('light-mode');
    if (toggleBtn) toggleBtn.textContent = '☀ Light';
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      body.classList.toggle('light-mode');
      const isLight = body.classList.contains('light-mode');
      localStorage.setItem('eventara-theme', isLight ? 'light' : 'dark');
      toggleBtn.textContent = isLight ? '☀ Light' : '☾ Dark';
    });
  }
})();

/* ── Navbar Scroll Effect ─────────────────────────────────── */
(function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ── Active Nav Link ──────────────────────────────────────── */
(function setActiveNavLink() {
  const links    = document.querySelectorAll('.nav-link');
  const current  = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === current || (current === '' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });
})();

/* ── Scroll Animations ────────────────────────────────────── */
(function initScrollAnimations() {
  const els = document.querySelectorAll('.animate-on-scroll');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
})();

/* ── Toast Notification ───────────────────────────────────── */
function showToast(message, type = 'info', duration = 4000) {
  let container = document.querySelector('.toast-container-custom');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container-custom';
    document.body.appendChild(container);
  }

  const icons = { success: '✓', error: '✕', info: '✦' };
  const toast  = document.createElement('div');
  toast.className = `toast-custom ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-msg">${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.35s ease forwards';
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

/* ── Form Validation ──────────────────────────────────────── */
function validateField(field) {
  const value = field.value.trim();
  const type  = field.type;
  const name  = field.name || field.id;

  field.classList.remove('is-valid', 'is-invalid');

  if (field.hasAttribute('required') && !value) {
    field.classList.add('is-invalid');
    const fb = field.closest('.mb-3, .mb-4')?.querySelector('.invalid-feedback');
    if (fb) fb.textContent = 'This field is required.';
    return false;
  }

  if (type === 'email' && value) {
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(value)) {
      field.classList.add('is-invalid');
      const fb = field.closest('.mb-3, .mb-4')?.querySelector('.invalid-feedback');
      if (fb) fb.textContent = 'Please enter a valid email address.';
      return false;
    }
  }

  if ((name === 'phone' || type === 'tel') && value) {
    const phoneRx = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    if (!phoneRx.test(value.replace(/\s/g, ''))) {
      field.classList.add('is-invalid');
      const fb = field.closest('.mb-3, .mb-4')?.querySelector('.invalid-feedback');
      if (fb) fb.textContent = 'Please enter a valid phone number.';
      return false;
    }
  }

  if (name === 'password' && value) {
    if (value.length < 6) {
      field.classList.add('is-invalid');
      const fb = field.closest('.mb-3, .mb-4')?.querySelector('.invalid-feedback');
      if (fb) fb.textContent = 'Password must be at least 6 characters.';
      return false;
    }
  }

  if (value) field.classList.add('is-valid');
  return true;
}

function validateForm(form) {
  const fields = form.querySelectorAll('input, select, textarea');
  let valid = true;
  fields.forEach(f => { if (!validateField(f)) valid = false; });
  return valid;
}

/* ── Booking Form ─────────────────────────────────────────── */
(function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  // Real-time validation
  form.querySelectorAll('input, select, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) validateField(field);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm(form)) {
      showToast('Please fix the errors before submitting.', 'error');
      return;
    }
    // Simulate submission
    const btn = form.querySelector('[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing…';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.disabled  = false;
      form.reset();
      form.querySelectorAll('.is-valid').forEach(f => f.classList.remove('is-valid'));
      showToast('🎉 Booking request submitted! We\'ll contact you within 24 hours.', 'success', 6000);

      // Save to localStorage for Dashboard
      const data = Object.fromEntries(new FormData(form));
      data.id       = Date.now();
      data.status   = 'Pending';
      data.created  = new Date().toLocaleDateString('en-IN');
      const existing = JSON.parse(localStorage.getItem('eventara-bookings') || '[]');
      existing.push(data);
      localStorage.setItem('eventara-bookings', JSON.stringify(existing));
    }, 1800);
  });
})();

/* ── Contact Form ─────────────────────────────────────────── */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm(form)) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    const btn = form.querySelector('[type="submit"]');
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending…';
    btn.disabled  = true;

    setTimeout(() => {
      btn.innerHTML = 'Send Message';
      btn.disabled  = false;
      form.reset();
      form.querySelectorAll('.is-valid').forEach(f => f.classList.remove('is-valid'));
      showToast('Message sent! We\'ll reply within 24 hours.', 'success');
    }, 1600);
  });
})();

/* ── Auth Forms ───────────────────────────────────────────── */
(function initAuthForms() {
  const tabs      = document.querySelectorAll('.auth-tab');
  const panels    = document.querySelectorAll('.auth-panel');
  const loginForm = document.getElementById('loginForm');
  const regForm   = document.getElementById('registerForm');

  // Tab switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      panels.forEach(p => {
        p.style.display = p.id === target ? 'block' : 'none';
      });
    });
  });

  // Login
  if (loginForm) {
    loginForm.querySelectorAll('input').forEach(f => f.addEventListener('blur', () => validateField(f)));
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateForm(loginForm)) return;
      const btn = loginForm.querySelector('[type="submit"]');
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Signing in…';
      btn.disabled  = true;

      setTimeout(() => {
        // Fake auth — save session
        const email = loginForm.querySelector('[name="email"]').value;
        localStorage.setItem('eventara-user', JSON.stringify({ email, name: email.split('@')[0] }));
        showToast('Welcome back! Redirecting…', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 1500);
      }, 1600);
    });
  }

  // Register
  if (regForm) {
    regForm.querySelectorAll('input').forEach(f => f.addEventListener('blur', () => validateField(f)));
    regForm.addEventListener('submit', e => {
      e.preventDefault();
      const pwd  = regForm.querySelector('[name="password"]')?.value;
      const cpwd = regForm.querySelector('[name="confirm_password"]')?.value;
      if (pwd && cpwd && pwd !== cpwd) {
        const cf = regForm.querySelector('[name="confirm_password"]');
        cf.classList.add('is-invalid');
        const fb = cf.closest('.mb-3, .mb-4')?.querySelector('.invalid-feedback');
        if (fb) fb.textContent = 'Passwords do not match.';
        return;
      }
      if (!validateForm(regForm)) return;

      const btn = regForm.querySelector('[type="submit"]');
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Creating account…';
      btn.disabled  = true;

      setTimeout(() => {
        const name  = regForm.querySelector('[name="name"]').value;
        const email = regForm.querySelector('[name="email"]').value;
        localStorage.setItem('eventara-user', JSON.stringify({ email, name }));
        showToast('Account created! Welcome to Eventara 🎉', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 1500);
      }, 1800);
    });
  }
})();

/* ── Dashboard ────────────────────────────────────────────── */
(function initDashboard() {
  if (!document.querySelector('.dashboard-section')) return;

  // Load user
  const user = JSON.parse(localStorage.getItem('eventara-user') || 'null');
  const nameEl = document.getElementById('dashUserName');
  if (nameEl && user) nameEl.textContent = user.name || 'Guest';

  // Load bookings
  const bookings = JSON.parse(localStorage.getItem('eventara-bookings') || '[]');
  const tableEl  = document.getElementById('bookingsTable');
  const countEl  = document.getElementById('bookingCount');
  const pendEl   = document.getElementById('pendingCount');

  if (countEl) countEl.textContent = bookings.length;
  if (pendEl)  pendEl.textContent  = bookings.filter(b => b.status === 'Pending').length;

  if (tableEl) {
    if (!bookings.length) {
      tableEl.innerHTML = `
        <div class="text-center py-4">
          <p style="color:var(--text-muted);font-size:.9rem;">No bookings yet.</p>
          <a href="booking.html" class="btn-gold" style="font-size:.78rem;padding:10px 22px;">Book an Event</a>
        </div>`;
    } else {
      tableEl.innerHTML = bookings.slice().reverse().map(b => `
        <div class="booking-row">
          <div>
            <div style="font-family:var(--font-display);font-size:1.05rem;color:var(--text)">${b.name || 'Event'}</div>
            <div style="font-size:.78rem;color:var(--text-muted);margin-top:2px">${b.date || 'TBD'} &bull; ${b.created || ''}</div>
          </div>
          <span class="booking-type-badge">${b['event-type'] || b.eventType || 'Event'}</span>
          <span class="status-badge status-${(b.status || 'pending').toLowerCase()}">${b.status || 'Pending'}</span>
        </div>
      `).join('');
    }
  }

  // Sidebar nav
  const navItems = document.querySelectorAll('.dash-nav-item');
  const sections = document.querySelectorAll('.dash-panel');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
      const target = item.dataset.panel;
      sections.forEach(s => {
        s.style.display = s.id === target ? 'block' : 'none';
      });
    });
  });

  // Logout
  const logoutBtn = document.getElementById('dashLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('eventara-user');
      showToast('Logged out successfully.', 'info');
      setTimeout(() => window.location.href = 'login.html', 1200);
    });
  }
})();

/* ── Gallery Filter ───────────────────────────────────────── */
(function initGalleryFilter() {
  const btns  = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.gallery-item');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      items.forEach(item => {
        if (filter === 'all' || item.dataset.cat === filter) {
          item.style.display = '';
          item.style.animation = 'fadeUp 0.4s ease';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
})();

/* ── Lightbox ─────────────────────────────────────────────── */
(function initLightbox() {
  const lb      = document.getElementById('lightbox');
  const lbImg   = document.getElementById('lightboxImg');
  const lbClose = document.getElementById('lightboxClose');
  if (!lb) return;

  document.querySelectorAll('.gallery-item[data-src]').forEach(item => {
    item.addEventListener('click', () => {
      lbImg.src = item.dataset.src;
      lb.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeLb = () => {
    lb.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => { lbImg.src = ''; }, 300);
  };

  if (lbClose) lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
})();

/* ── Countdown Timer ──────────────────────────────────────── */
(function initCountdown() {
  const container = document.getElementById('countdown');
  if (!container) return;

  // Target: next New Year by default, or use data-target attribute
  const targetAttr = container.dataset.target;
  let target;
  if (targetAttr) {
    target = new Date(targetAttr);
  } else {
    const now = new Date();
    target = new Date(now.getFullYear() + 1, 0, 1); // Next Jan 1
  }

  const dEl = document.getElementById('cd-days');
  const hEl = document.getElementById('cd-hours');
  const mEl = document.getElementById('cd-minutes');
  const sEl = document.getElementById('cd-seconds');

  function update() {
    const diff = target - new Date();
    if (diff <= 0) {
      if (dEl) dEl.textContent = '00';
      if (hEl) hEl.textContent = '00';
      if (mEl) mEl.textContent = '00';
      if (sEl) sEl.textContent = '00';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);

    if (dEl) dEl.textContent = String(d).padStart(2, '0');
    if (hEl) hEl.textContent = String(h).padStart(2, '0');
    if (mEl) mEl.textContent = String(m).padStart(2, '0');
    if (sEl) sEl.textContent = String(s).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
})();

/* ── FAQ Accordion ────────────────────────────────────────── */
(function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item   = q.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
})();

/* ── Testimonials Auto-rotate ─────────────────────────────── */
(function initTestimonialCarousel() {
  const carousel = document.getElementById('testimonialCarousel');
  if (!carousel) return;
  // Bootstrap Carousel — just ensure auto-play is on
  // We can also manually control it:
  const bc = bootstrap?.Carousel?.getInstance(carousel)
          || (bootstrap?.Carousel ? new bootstrap.Carousel(carousel, { interval: 5000, ride: 'carousel' }) : null);
})();

/* ── Hero Number Counter Animation ───────────────────────────*/
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const end   = parseInt(el.dataset.count, 10);
      const dur   = 1800;
      const step  = end / (dur / 16);
      let   cur   = 0;

      const timer = setInterval(() => {
        cur = Math.min(cur + step, end);
        el.textContent = Math.floor(cur) + (el.dataset.suffix || '');
        if (cur >= end) clearInterval(timer);
      }, 16);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

/* ── Smooth Page Transitions ──────────────────────────────── */
(function initPageTransitions() {
  // Fade in on load
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  window.addEventListener('load', () => {
    document.body.style.opacity = '1';
  });
})();