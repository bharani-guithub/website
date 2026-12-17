// ============================================
// learn.js — article list and article pages
// To add an article: put a Markdown file in learn/articles/,
// add an entry for it at the top of learn/articles.json, and
// put its slug in the right place in learn/series.json.
// ============================================

// ----- helpers -----
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const formatDate = iso =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
const readingTime = text => Math.max(1, Math.round(text.trim().split(/\s+/).length / 220));

async function loadArticles() {
  const res = await fetch('articles.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('Could not load articles.json');
  return res.json();
}
// Reading order. series.json lists each topic's articles in the order
// to read them, and "path" lists the topics in order. Articles that
// aren't in series.json yet still work; they just have no part number.
async function loadSeries() {
  try {
    const res = await fetch('series.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    return { path: data.path || [], series: data.series || {} };
  } catch { return { path: [], series: {} }; }
}
// Adds a.part and a.of to each article that appears in its topic's series
function applySeries(articles, data) {
  articles.forEach(a => {
    const list = data.series[a.category] || [];
    const i = list.indexOf(a.slug);
    if (i >= 0) { a.part = i + 1; a.of = list.filter(s => articles.some(x => x.slug === s)).length; }
  });
}
// The full reading path: every topic in order, each topic's articles in order
function readingPath(articles, data) {
  const bySlug = new Map(articles.map(a => [a.slug, a]));
  const cats = [...data.path, ...Object.keys(data.series).filter(c => !data.path.includes(c))];
  const out = [];
  cats.forEach(c => (data.series[c] || []).forEach(slug => {
    const a = bySlug.get(slug);
    if (a && a.category === c && !out.includes(a)) out.push(a);
  }));
  return out;
}
const partLabel = a => a.part ? `Part ${a.part} of ${a.of}` : null;

async function loadText(slug) {
  const res = await fetch(`articles/${encodeURIComponent(slug)}.md`, { cache: 'no-cache' });
  if (!res.ok) throw new Error('Article not found');
  return res.text();
}

// ----- list page -----
async function initList() {
  const list = document.getElementById('article-list');
  const chips = document.getElementById('chips');
  const search = document.getElementById('search');
  const empty = document.getElementById('empty');

  let articles, seriesData;
  try {
    [articles, seriesData] = await Promise.all([loadArticles(), loadSeries()]);
    applySeries(articles, seriesData);
  } catch (e) {
    list.textContent = 'Sorry, the articles could not be loaded. Please try again later.';
    return;
  }
  // Load text for reading time and full-text search
  await Promise.all(articles.map(async a => {
    try { a.text = await loadText(a.slug); } catch { a.text = ''; }
    a.minutes = readingTime(a.text);
  }));

  const ORDER = ['Valuation', 'Accounting', 'Auditing', 'Fraud'];
  const found = new Set(articles.map(a => a.category));
  const categories = ['All', ...ORDER.filter(c => found.has(c)), ...[...found].filter(c => !ORDER.includes(c))];
  let active = 'All';
  categories.forEach(c => {
    const b = el('button', 'chip', c);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(c === active));
    b.addEventListener('click', () => {
      active = c;
      chips.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', String(x.textContent === c)));
      render();
    });
    chips.appendChild(b);
  });
  search.addEventListener('input', render);

  function render() {
    const q = search.value.trim().toLowerCase();
    const shown = articles.filter(a =>
      (active === 'All' || a.category === active) &&
      (!q || [a.title, a.summary, a.category, a.text].join(' ').toLowerCase().includes(q))
    );
    // A single topic shows in reading order (Part 1 first); "All" stays newest first
    if (active !== 'All') shown.sort((a, b) => (a.part || 1e9) - (b.part || 1e9));
    list.replaceChildren(...shown.map(card));
    empty.hidden = shown.length > 0;
  }

  function card(a) {
    const link = el('a', 'article-card');
    link.dataset.cat = a.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.href = `article.html?a=${encodeURIComponent(a.slug)}`;
    const meta = el('div', 'card-meta');
    meta.append(el('span', 'cat-tag', a.category));
    if (a.part) meta.append(el('span', 'mins', partLabel(a)));
    meta.append(el('span', 'mins', `${a.minutes} min read`));
    link.append(meta, el('h3', null, a.title), el('p', null, a.summary), el('span', 'read', 'Read article'));
    return link;
  }

  render();
}

// ----- article page -----
async function initArticle() {
  const slug = new URLSearchParams(location.search).get('a');
  const titleEl = document.getElementById('post-title');
  const body = document.getElementById('post-body');

  try {
    const [articles, seriesData] = await Promise.all([loadArticles(), loadSeries()]);
    applySeries(articles, seriesData);
    const i = articles.findIndex(a => a.slug === slug);
    if (i < 0) throw new Error('Article not found');
    const a = articles[i];
    document.getElementById('post').dataset.cat = a.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const text = await loadText(a.slug);

    document.title = `${a.title} — Bharani Kumar`;
    const desc = document.createElement('meta');
    desc.name = 'description';
    desc.content = a.summary;
    document.head.appendChild(desc);

    titleEl.textContent = a.title;
    const meta = document.getElementById('post-meta');
    meta.append(el('span', 'cat-tag', a.category));
    if (a.part) meta.append(el('span', null, partLabel(a)));
    meta.append(el('span', null, formatDate(a.date)), el('span', null, `${readingTime(text)} min read`));
    body.innerHTML = marked.parse(text);

    // Previous / next in the reading path. At the end of one topic, "Next"
    // goes to Part 1 of the next topic. Articles not in series.json fall
    // back to newer / older by date (articles.json is newest first).
    const nav = document.getElementById('post-nav');
    const link = (art, cls, label) => {
      const l = el('a', cls);
      l.href = `article.html?a=${encodeURIComponent(art.slug)}`;
      l.append(el('span', 'nav-label', label), document.createTextNode(art.title));
      return l;
    };
    const path = readingPath(articles, seriesData);
    const p = path.indexOf(a);
    let prev, next, prevLabel = '← Previous', nextLabel = 'Next →';
    if (p >= 0) {
      prev = path[p - 1];
      next = path[p + 1];
      if (prev && prev.category !== a.category) prevLabel = `← Previous topic: ${prev.category}`;
      if (next && next.category !== a.category) nextLabel = `Next topic: ${next.category} →`;
    } else {
      prev = articles[i + 1];
      next = articles[i - 1];
    }
    if (prev) nav.appendChild(link(prev, 'prev', prevLabel));
    if (next) nav.appendChild(link(next, 'next', nextLabel));
  } catch (e) {
    titleEl.textContent = 'Article not found';
    body.replaceChildren(el('p', null, 'Sorry, that article could not be found. '));
    const back = el('a', null, 'Browse all articles');
    back.href = './';
    body.firstChild.appendChild(back);
  }
}

if (document.getElementById('article-list')) initList();
if (document.getElementById('post')) initArticle();
