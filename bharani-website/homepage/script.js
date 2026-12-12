// ============================================
// script.js — Bharani Kumar Velakaturi
// ============================================

// ----- CLOCK -----
function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const pad = n => String(n).padStart(2, '0');
  document.getElementById('clock').textContent =
    `local time ${pad(hours)}:${pad(now.getMinutes())}:${pad(now.getSeconds())} ${ampm}`;
}
updateClock();
setInterval(updateClock, 1000);

// ----- DARK / LIGHT TOGGLE (light is the default) -----
const toggleButton = document.getElementById('theme-toggle');

function applyTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  toggleButton.textContent = dark ? '☀️' : '🌙';
  toggleButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  localStorage.setItem('theme-v2', dark ? 'dark' : 'light');
}

// Light is the default; dark only if the visitor chose it
applyTheme(localStorage.getItem('theme-v2') === 'dark');

toggleButton.addEventListener('click', () => applyTheme(!document.body.classList.contains('dark-mode')));

// ----- GUITAR STRINGS -----
// Six strings across the hero. Move the pointer across them to strum.
// Sound is off by default; the toggle turns on a plucked-string sound.
(function strings() {
  const svg = document.getElementById('strings');
  const soundBtn = document.getElementById('sound-toggle');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  // Standard tuning, low E (top) to high E (bottom)
  const FREQS = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];
  const WIDTHS = [3.2, 2.7, 2.2, 1.7, 1.3, 1.0];

  let W = 0, H = 0;
  const strs = FREQS.map((f, i) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('stroke-width', WIDTHS[i]);
    p.setAttribute('stroke-linecap', 'round');
    svg.appendChild(p);
    return { el: p, y: 0, amp: 0, x: 0, t0: 0, freq: f, wobble: 7 + i * 1.6 };
  });

  function layout() {
    W = svg.clientWidth;
    H = svg.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pad = H * 0.12;
    strs.forEach((s, i) => {
      s.y = pad + (i * (H - 2 * pad)) / (strs.length - 1);
      draw(s, 0);
    });
  }

  function draw(s, d) {
    // Quadratic curve bent at the pluck point
    s.el.setAttribute('d', `M0 ${s.y} Q ${s.x || W / 2} ${s.y + d * 2} ${W} ${s.y}`);
  }

  let running = false;
  function tick(now) {
    let active = false;
    for (const s of strs) {
      if (!s.amp) continue;
      const t = (now - s.t0) / 1000;
      const decay = Math.exp(-t / 0.55);
      if (decay < 0.02) {
        s.amp = 0;
        s.el.classList.remove('hot');
        draw(s, 0);
        continue;
      }
      active = true;
      draw(s, s.amp * decay * Math.cos(2 * Math.PI * s.wobble * t));
      if (t > 0.25) s.el.classList.remove('hot');
    }
    running = active;
    if (active) requestAnimationFrame(tick);
  }

  function pluck(s, x, strength, dir) {
    s.x = Math.max(W * 0.08, Math.min(W * 0.92, x));
    s.amp = Math.max(-18, Math.min(18, strength * dir));
    s.t0 = performance.now();
    s.el.classList.add('hot');
    playNote(s.freq);
    if (reduceMotion) {
      // Just flash the string, no wobble
      setTimeout(() => s.el.classList.remove('hot'), 250);
      s.amp = 0;
      return;
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  // Detect the pointer crossing a string between two moves
  let last = null;
  function local(e) {
    const r = svg.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  svg.addEventListener('pointermove', e => {
    const p = local(e);
    if (last) {
      const dy = p.y - last.y;
      for (const s of strs) {
        if ((last.y - s.y) * (p.y - s.y) < 0) {
          pluck(s, p.x, 6 + Math.min(Math.abs(dy), 30) * 0.4, Math.sign(dy));
        }
      }
    }
    last = p;
  });
  svg.addEventListener('pointerleave', () => { last = null; });
  svg.addEventListener('pointerdown', e => {
    const p = local(e);
    let best = null, dist = 16;
    for (const s of strs) {
      const d = Math.abs(s.y - p.y);
      if (d < dist) { best = s; dist = d; }
    }
    if (best) pluck(best, p.x, 12, 1);
    last = p;
  });

  // ----- sound: Karplus–Strong plucked string -----
  let ctx = null, soundOn = false;
  const buffers = new Map();

  function makeBuffer(freq) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 1.6);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    const N = Math.round(sr / freq);
    for (let i = 0; i < len; i++) {
      if (i < N) out[i] = Math.random() * 2 - 1;
      else out[i] = 0.996 * 0.5 * (out[i - N] + out[i - N - 1 < 0 ? 0 : i - N - 1]);
    }
    return buf;
  }

  function playNote(freq) {
    if (!soundOn || !ctx) return;
    if (!buffers.has(freq)) buffers.set(freq, makeBuffer(freq));
    const src = ctx.createBufferSource();
    src.buffer = buffers.get(freq);
    const gain = ctx.createGain();
    gain.gain.value = 0.18;
    src.connect(gain).connect(ctx.destination);
    src.start();
  }

  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    if (soundOn && !ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.textContent = soundOn ? '🔊 sound on' : '🔇 sound off';
  });

  window.addEventListener('resize', layout);
  layout();
})();

// ----- REVEAL ON SCROLL -----
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ----- LATEST ARTICLES (from learn/articles.json) -----
(async function latestArticles() {
  const list = document.getElementById('teaser-list');
  if (!list) return;
  try {
    const res = await fetch('learn/articles.json', { cache: 'no-cache' });
    const articles = (await res.json()).slice(0, 3);
    articles.forEach(a => {
      const link = document.createElement('a');
      link.className = 'teaser-item';
      link.href = `learn/article.html?a=${encodeURIComponent(a.slug)}`;
      const cat = document.createElement('span');
      cat.className = 'teaser-cat';
      cat.textContent = a.category;
      const text = document.createElement('div');
      const h = document.createElement('h3');
      h.textContent = a.title;
      const p = document.createElement('p');
      p.textContent = a.summary;
      text.append(h, p);
      const arrow = document.createElement('span');
      arrow.className = 'teaser-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      link.append(cat, text, arrow);
      list.appendChild(link);
    });
  } catch (e) {
    list.closest('section').hidden = true;
  }
})();

// ----- PROJECT CARD SPOTLIGHT -----
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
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

// ----- ACTIVE NAV HIGHLIGHT -----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 120) current = section.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}, { passive: true });
