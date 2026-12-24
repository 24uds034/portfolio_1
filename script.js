/* ==========================================================================
   Sasikumar — Personal Portfolio JavaScript
   Vanilla JS (no frameworks) | Theme Toggle, Navigation, Animations, Validation
   ========================================================================== */

(() => {
  'use strict';

  const root = document.documentElement;
  const themeColorMeta = document.getElementById('theme-color-meta');
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const themeToggle = document.querySelector('.theme-toggle');
  const floatingTop = document.getElementById('floating-top');
  const backToTopButtons = [document.querySelector('.back-to-top'), floatingTop].filter(Boolean);
  const toastEl = document.getElementById('toast');
  const form = document.getElementById('contact-form');
  const fields = ['name', 'email', 'message'].map((id) => document.getElementById(id));

  /* ------------------------------------------------------------------------
     1. DYNAMIC COPYRIGHT YEAR
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. TOAST NOTIFICATION HELPER
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     3. DARK / LIGHT THEME TOGGLE (persisted in localStorage)
     ------------------------------------------------------------------------ */
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.dataset.theme = savedTheme;
  } else {
    root.dataset.theme = 'dark';
  }
  updateThemeUI();

  function updateThemeUI() {
    const isLight = root.dataset.theme === 'light';
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isLight ? '#f5f7fc' : '#0a0e1a');
    }
    if (!themeToggle) return;
    const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.title = label;
    themeToggle.innerHTML = isLight
      ? '<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z"></path></svg>'
      : '<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('portfolio-theme', root.dataset.theme);
      updateThemeUI();
    });
  }

  /* ------------------------------------------------------------------------
     4. MOBILE NAVIGATION MENU
     ------------------------------------------------------------------------ */
  function closeMenu() {
    if (!menuToggle || !navMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    navMenu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      navMenu.classList.toggle('is-open', !isOpen);
      document.body.classList.toggle('menu-open', !isOpen);
    });
  }

  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMenu();
  });

  /* ------------------------------------------------------------------------
     5. ACTIVE NAV LINK ON SCROLL & SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  const sections = [...document.querySelectorAll('main section[id]')];

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: '-28% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));
  } else {
    document.querySelectorAll('.reveal').forEach((item) => item.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     6. BACK-TO-TOP BUTTONS
     ------------------------------------------------------------------------ */
  function toggleFloatingTop() {
    if (!floatingTop) return;
    floatingTop.classList.toggle('is-visible', window.scrollY > 420);
  }

  window.addEventListener('scroll', toggleFloatingTop, { passive: true });
  toggleFloatingTop();

  backToTopButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ------------------------------------------------------------------------
     7. INTERACTIVE PLACEHOLDERS (no fake or broken links)
     ------------------------------------------------------------------------ */
  const placeholderMessages = {
    resume: 'Resume placeholder: place your PDF at assets/resume/resume.pdf and switch the button to a download link.',
    repo: 'Project repository URL is not added yet. Update the button in index.html once your GitHub link is ready.',
    github: 'GitHub profile URL is not added yet. Update the footer icon in index.html with your GitHub link.'
  };

  document.querySelectorAll('[data-placeholder]').forEach((el) => {
    el.addEventListener('click', () => {
      const key = el.getAttribute('data-placeholder');
      showToast(placeholderMessages[key] || 'This link will be added soon.');
    });
  });

  /* ------------------------------------------------------------------------
     8. COPY EMAIL ADDRESS TO CLIPBOARD
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.querySelector('.copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email');
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email address copied to clipboard.');
      } catch {
        showToast(`Copy manually: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. CONTACT FORM VALIDATION (static site notice)
     ------------------------------------------------------------------------ */
  const validators = {
    name: (value) => (value.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).'),
    email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Please enter a valid email address.'),
    message: (value) => (value.trim().length >= 10 ? '' : 'Please enter a message (at least 10 characters).')
  };

  function validateField(field) {
    if (!field) return false;
    const errorEl = document.getElementById(`${field.id}-error`);
    const errorMessage = validators[field.id](field.value);
    field.setAttribute('aria-invalid', String(Boolean(errorMessage)));
    if (errorEl) errorEl.textContent = errorMessage;
    return !errorMessage;
  }

  fields.forEach((field) => {
    if (!field) return;
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const allValid = fields.map(validateField).every(Boolean);
      const statusEl = document.getElementById('form-status');

      if (!statusEl) return;

      if (allValid) {
        statusEl.classList.remove('is-error');
        statusEl.textContent = 'All fields are valid. Because this is a static site without a backend, no message was sent. Please use the email or LinkedIn link to reach out.';
      } else {
        statusEl.classList.add('is-error');
        statusEl.textContent = 'Please fix the highlighted fields above.';
        const firstInvalid = fields.find((f) => f && f.getAttribute('aria-invalid') === 'true');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }
})();
