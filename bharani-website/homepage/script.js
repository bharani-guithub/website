// ============================================
// script.js — Bharani Kumar Velakaturi
// ============================================

// ----- CLOCK -----
function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  let seconds = now.getSeconds();

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;

  hours   = String(hours).padStart(2, '0');
  minutes = String(minutes).padStart(2, '0');
  seconds = String(seconds).padStart(2, '0');

  document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds} ${ampm}`;
}
updateClock();
setInterval(updateClock, 1000);

// ----- DARK / LIGHT TOGGLE -----
const toggleButton = document.getElementById('theme-toggle');

function applyTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  toggleButton.textContent = dark ? '☀️ Light' : '🌙 Dark';
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

// Apply saved preference on load
applyTheme(localStorage.getItem('theme') === 'dark');

toggleButton.addEventListener('click', function () {
  applyTheme(!document.body.classList.contains('dark-mode'));
});

// ----- CONTACT FORM (Netlify Forms) -----
const contactForm = document.querySelector('.contact-form');

contactForm.addEventListener('submit', async function (e) {
  e.preventDefault();
  const msg = document.getElementById('form-msg');
  const button = contactForm.querySelector('button[type="submit"]');

  button.disabled = true;
  msg.textContent = 'Sending...';

  try {
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(contactForm)).toString()
    });
    if (!response.ok) throw new Error('Request failed: ' + response.status);
    msg.textContent = '✅ Thanks! Message received. I\'ll get back to you soon.';
    contactForm.reset();
  } catch (err) {
    msg.textContent = '⚠️ Sorry, your message could not be sent. Please try again later.';
  } finally {
    button.disabled = false;
  }
});

// ----- SMOOTH ACTIVE NAV HIGHLIGHT -----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 80) {
      current = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.style.color = link.getAttribute('href') === `#${current}` ? '#0f172a' : '';
  });
});
