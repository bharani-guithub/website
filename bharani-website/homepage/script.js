// ============================================
// script.js — Bharani Kumar
// Builds the homepage from learn/articles.json:
// the newest article is featured, then one section per category.
// ============================================

// Short descriptions for each topic section. A new category in
// articles.json gets its own section automatically, even without one.
const TOPICS = {
  Valuation:  'What a business is worth, and how valuation professionals work it out.',
  Accounting: 'The building blocks: journal entries, financial statements and the rules behind them.',
  Auditing:   'How auditors plan their work, test the numbers and reach a conclusion.',
  Fraud:      'How occupational fraud happens, and the warning signs it leaves behind.'
};

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const formatDate = iso =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
const readingTime = text => Math.max(1, Math.round(text.trim().split(/\s+/).length / 220));
const articleUrl = a => `learn/article.html?a=${encodeURIComponent(a.slug)}`;

// The first highlighted line (> ...) in the article, used as the featured pull quote
function keyIdea(md) {
  const line = md.split('\n').find(l => l.startsWith('>'));
  return line ? line.replace(/^>\s*/, '').replace(/\*\*/g, '').trim() : '';
}

// The article's section headings (## ...), used as a short table of contents
function headings(md) {
  return md.split('\n').filter(l => /^##\s/.test(l)).map(l => l.replace(/^##\s*/, '').replace(/\*\*/g, '').trim());
}

function contents(a, max) {
  const ol = el('ol', 'contents');
  a.sections.slice(0, max).forEach(h => ol.appendChild(el('li', null, h)));
  return ol;
}

function meta(a) {
  const m = el('p', 'meta');
  m.append(el('span', 'cat', a.category), el('span', null, formatDate(a.date)), el('span', null, `${a.minutes} min read`));
  return m;
}

function featuredCard(a) {
  const link = el('a', 'featured');
  link.href = articleUrl(a);
  link.dataset.cat = slugify(a.category);
  const text = el('div', 'featured-text');
  text.append(meta(a), el('h2', null, a.title), el('p', 'summary', a.summary), el('span', 'read', 'Read the article'));
  const side = el('div', 'featured-side');
  side.setAttribute('aria-hidden', 'true');
  if (a.idea) {
    side.append(el('span', 'side-label', 'Key idea'), el('p', 'idea', a.idea));
  } else if (a.sections.length) {
    side.append(el('span', 'side-label', 'In this article'), contents(a, 5));
  } else {
    side.append(el('span', 'side-label', a.category));
  }
  link.append(text, side);
  return link;
}

function card(a, wide) {
  const link = el('a', wide ? 'card wide' : 'card');
  link.href = articleUrl(a);
  const text = el('div', 'card-text');
  text.append(el('p', 'card-date', `${formatDate(a.date)} · ${a.minutes} min read`), el('h3', null, a.title), el('p', 'card-summary', a.summary));
  link.append(text);
  // A topic's only article gets the full width, with its contents beside it
  if (wide && a.sections.length) {
    const side = el('div', 'card-side');
    side.append(el('span', 'side-label', 'In this article'), contents(a, 5));
    link.append(side);
  }
  return link;
}

(async function build() {
  const featured = document.getElementById('featured');
  const topics = document.getElementById('topics');
  let articles;
  try {
    const res = await fetch('learn/articles.json', { cache: 'no-cache' });
    articles = await res.json();
  } catch (e) {
    featured.textContent = 'Sorry, the articles could not be loaded. Please try again later.';
    return;
  }

  await Promise.all(articles.map(async a => {
    try {
      const r = await fetch(`learn/articles/${encodeURIComponent(a.slug)}.md`, { cache: 'no-cache' });
      const md = r.ok ? await r.text() : '';
      a.minutes = readingTime(md);
      a.idea = keyIdea(md);
      a.sections = headings(md);
    } catch { a.minutes = 1; a.idea = ''; a.sections = []; }
  }));

  // Reading order within each topic, from learn/series.json
  let series = {};
  try {
    const r = await fetch('learn/series.json', { cache: 'no-cache' });
    if (r.ok) series = (await r.json()).series || {};
  } catch {}
  const partOf = a => {
    const i = (series[a.category] || []).indexOf(a.slug);
    return i < 0 ? 1e9 : i;
  };

  if (articles.length) featured.appendChild(featuredCard(articles[0]));

  // One section per category, in order of the newest article in each
  const nav = document.getElementById('topic-nav');
  // Known topics first, in the order listed in TOPICS; any new category follows
  const found = new Set(articles.map(a => a.category));
  const cats = [...Object.keys(TOPICS).filter(c => found.has(c)), ...[...found].filter(c => !TOPICS[c])];
  cats.forEach((cat, i) => {
    const id = slugify(cat);
    // Part 1 first; articles not yet in series.json go last
    const list = articles.filter(a => a.category === cat).sort((a, b) => partOf(a) - partOf(b));
    const sec = el('section', 'topic');
    sec.id = id;
    sec.dataset.cat = id;
    const head = el('div', 'topic-head');
    const title = el('div');
    title.append(el('p', 'topic-count', `${list.length} article${list.length === 1 ? '' : 's'}`), el('h2', null, cat));
    head.append(title);
    if (TOPICS[cat]) head.append(el('p', 'topic-desc', TOPICS[cat]));
    const grid = el('div', `cards n${Math.min(list.length, 3)}`);
    list.slice(0, 6).forEach(a => grid.appendChild(card(a, list.length === 1)));
    const inner = el('div', 'wrap');
    inner.append(head, grid);
    if (list.length > 6) {
      const more = el('a', 'topic-more', `All ${cat.toLowerCase()} articles →`);
      more.href = 'learn/';
      inner.append(more);
    }
    sec.append(inner);
    topics.appendChild(sec);

    // Add the topic to the header menu
    const li = el('li');
    const a = el('a', null, cat);
    a.href = `#${id}`;
    li.append(a);
    nav.insertBefore(li, nav.children[i]);
  });
})();

// ----- CONTACT FORM (Netlify Forms) -----
const contactForm = document.querySelector('.contact-form');
contactForm.addEventListener('submit', async function (e) {
  e.preventDefault();
  const msg = document.getElementById('form-msg');
  const button = contactForm.querySelector('button[type="submit"]');
  button.disabled = true;
  msg.textContent = 'Sending…';
  try {
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(contactForm)).toString()
    });
    if (!response.ok) throw new Error('Request failed: ' + response.status);
    msg.textContent = 'Thank you. Your message has been sent.';
    contactForm.reset();
  } catch (err) {
    msg.textContent = 'Sorry, your message could not be sent. Please try again later, or reach me on LinkedIn.';
  } finally {
    button.disabled = false;
  }
});
