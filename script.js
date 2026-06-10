/* ══════════════════════════════════════════
   DECODELABS – script.js
   Theme Toggle · Mobile Nav · Form Validation
   ══════════════════════════════════════════ */

'use strict';

// ── THEME SYSTEM ──
const html       = document.documentElement;
const themeBtn   = document.getElementById('themeToggle');
const themeIcon  = themeBtn ? themeBtn.querySelector('.theme-icon') : null;

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('dl-theme', theme);
  if (themeIcon) themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️';
  if (themeBtn) themeBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
}

// Load saved preference or system preference
(function initTheme() {
  const saved = localStorage.getItem('dl-theme');
  if (saved) {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }
})();

if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

// ── MOBILE NAV ──
const hamburger    = document.getElementById('hamburger');
const navLinks     = document.getElementById('navLinks');
const mobileOverlay = document.getElementById('mobileOverlay');

function openMenu() {
  navLinks.classList.add('open');
  hamburger.classList.add('active');
  mobileOverlay.classList.add('active');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  navLinks.classList.remove('open');
  hamburger.classList.remove('active');
  mobileOverlay.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

if (hamburger) {
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });
}

if (mobileOverlay) mobileOverlay.addEventListener('click', closeMenu);

// Close menu on nav link click
if (navLinks) {
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
});

// Sticky nav scroll shadow
const mainNav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  if (mainNav) {
    mainNav.style.boxShadow = window.scrollY > 8
      ? '0 4px 24px rgba(0,0,0,0.10)'
      : '';
  }
}, { passive: true });

// ══════════════════════════════════════════
//   FORM VALIDATION ENGINE
// ══════════════════════════════════════════

const emailRegex   = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex   = /^[+]?[\d\s\-().]{7,15}$/;
const passwordRegex = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/;

// ── Live Password Requirements ──
const pwInput = document.getElementById('passwordField');

const pwReqs = {
  'req-upper':   /[A-Z]/,
  'req-lower':   /[a-z]/,
  'req-digit':   /[0-9]/,
  'req-special': /[#?!@$%^&*-]/,
  'req-length':  /.{8,}/
};

if (pwInput) {
  pwInput.addEventListener('input', () => {
    const val = pwInput.value;
    Object.entries(pwReqs).forEach(([id, regex]) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (regex.test(val)) el.classList.add('met');
      else el.classList.remove('met');
    });
  });
}

// ── Field State Helpers ──
function setFieldError(id, msg) {
  const el    = document.getElementById(id);
  const errEl = document.getElementById(id + '-error');
  if (!el) return;
  el.classList.remove('is-valid');
  el.classList.add('is-invalid');
  el.setAttribute('aria-invalid', 'true');
  if (errEl) {
    errEl.textContent = msg;
    errEl.className = 'field-hint hint-error';
  }
}

function setFieldSuccess(id, msg) {
  const el    = document.getElementById(id);
  const errEl = document.getElementById(id + '-error');
  if (!el) return;
  el.classList.remove('is-invalid');
  el.classList.add('is-valid');
  el.setAttribute('aria-invalid', 'false');
  if (errEl) {
    errEl.textContent = msg || '';
    errEl.className = 'field-hint hint-success';
  }
}

function clearFieldState(id) {
  const el    = document.getElementById(id);
  const errEl = document.getElementById(id + '-error');
  if (!el) return;
  el.classList.remove('is-valid', 'is-invalid');
  el.removeAttribute('aria-invalid');
  if (errEl) {
    errEl.textContent = '';
    errEl.className = 'field-hint hint-info';
  }
}

// ── Validate Individual Field ──
function validateField(id) {
  const el  = document.getElementById(id);
  if (!el) return true;
  const val = (el.value || '').trim();

  switch (id) {
    case 'fullName':
      if (!val)           { setFieldError(id, 'Full name is required.'); return false; }
      if (val.length < 2) { setFieldError(id, 'Name must be at least 2 characters.'); return false; }
      setFieldSuccess(id, '');
      return true;

    case 'emailField':
      if (!val)                  { setFieldError(id, 'Email address is required.'); return false; }
      if (!emailRegex.test(val)) { setFieldError(id, 'Please enter a valid email (e.g. you@example.com).'); return false; }
      setFieldSuccess(id, '');
      return true;

    case 'phoneField':
      if (!val)                  { setFieldError(id, 'Phone number is required.'); return false; }
      if (!phoneRegex.test(val)) { setFieldError(id, 'Enter a valid phone number (7–15 digits).'); return false; }
      setFieldSuccess(id, '');
      return true;

    case 'passwordField':
      if (!val)                     { setFieldError(id, 'Password is required.'); return false; }
      if (!passwordRegex.test(val)) { setFieldError(id, 'Password does not meet all requirements.'); return false; }
      setFieldSuccess(id, '');
      return true;

    case 'confirmField': {
      const pw = document.getElementById('passwordField');
      const pwVal = pw ? pw.value : '';
      if (!val)         { setFieldError(id, 'Please confirm your password.'); return false; }
      if (val !== pwVal) { setFieldError(id, 'Passwords do not match.'); return false; }
      setFieldSuccess(id, '');
      return true;
    }

    default:
      return true;
  }
}

// ── Blur Validation on Each Field ──
const validatedFields = ['fullName', 'emailField', 'phoneField', 'passwordField', 'confirmField'];

validatedFields.forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('blur', () => validateField(id));
});

// ── Form Submit Handler ──
const form = document.getElementById('decodelabsForm');

if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const successBox = document.getElementById('successAlert');
    const errorBox   = document.getElementById('errorAlert');
    if (successBox) successBox.style.display = 'none';
    if (errorBox)   errorBox.style.display   = 'none';

    // Validate all fields
    const results = validatedFields.map(id => validateField(id));
    const hasFieldError = results.includes(false);

    // Check terms
    const agreed = document.getElementById('agreeTerms');
    if (agreed && !agreed.checked) {
      if (errorBox) {
        errorBox.innerHTML = '⚠ Please agree to the Terms of Service before submitting.';
        errorBox.style.display = 'block';
      }
      return;
    }

    if (hasFieldError) {
      if (errorBox) {
        errorBox.innerHTML = '⚠ Please fix the errors above before submitting.';
        errorBox.style.display = 'block';
      }
      return;
    }

    // Build payload
    const name  = document.getElementById('fullName').value.trim();
    const email = document.getElementById('emailField').value.trim();
    const phone = document.getElementById('phoneField').value.trim();
    const role  = document.getElementById('roleField').value;

    const payload = { name, email, phone, role: role || 'Not selected' };
    console.log('✅ Approved JSON Payload:', JSON.stringify(payload, null, 2));

    // Show success
    if (successBox) {
      successBox.innerHTML =
        '✓ <strong>Registration Successful!</strong><br>' +
        'Payload dispatched to the DecodeLabs portal.<br>' +
        '<small style="opacity:0.75;">Open browser console (F12) to see the JSON payload.</small>';
      successBox.style.display = 'block';
    }

    // Reset form
    this.reset();
    validatedFields.forEach(id => clearFieldState(id));
    const pwReqItems = document.getElementById('pwReqList');
    if (pwReqItems) {
      pwReqItems.querySelectorAll('.pw-req').forEach(r => r.classList.remove('met'));
    }
  });
}

// ── Smooth scroll polyfill for older Safari ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
