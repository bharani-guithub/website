// ============================================
// learn.js — article list and article pages
// To add an article: put a Markdown file in learn/articles/
// and add an entry for it at the top of learn/articles.json.
// ============================================

// ----- theme (shared with the homepage) -----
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

  let articles;
  try {
    articles = await loadArticles();
  } catch (e) {
    list.textContent = 'Sorry, the articles could not be loaded. Please try again later.';
    return;
  }
  // Load text for reading time and full-text search
  await Promise.all(articles.map(async a => {
    try { a.text = await loadText(a.slug); } catch { a.text = ''; }
    a.minutes = readingTime(a.text);
  }));

  const categories = ['All', ...new Set(articles.map(a => a.category))];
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
    list.replaceChildren(...shown.map(card));
    empty.hidden = shown.length > 0;
  }

  function card(a) {
    const link = el('a', 'article-card');
    link.href = `article.html?a=${encodeURIComponent(a.slug)}`;
    const meta = el('div', 'card-meta');
    meta.append(el('span', 'cat-tag', a.category), el('span', 'mono', `${a.minutes} min read`));
    link.append(meta, el('h3', null, a.title), el('p', null, a.summary), el('span', 'read', 'Read article →'));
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
    const articles = await loadArticles();
    const i = articles.findIndex(a => a.slug === slug);
    if (i < 0) throw new Error('Article not found');
    const a = articles[i];
    const text = await loadText(a.slug);

    document.title = `${a.title} — Bharani Kumar Velakaturi`;
    const desc = document.createElement('meta');
    desc.name = 'description';
    desc.content = a.summary;
    document.head.appendChild(desc);

    titleEl.textContent = a.title;
    const meta = document.getElementById('post-meta');
    meta.append(el('span', 'cat-tag', a.category), el('span', null, formatDate(a.date)), el('span', null, `${readingTime(text)} min read`));
    body.innerHTML = marked.parse(text);

    // Newer / older article links (list is newest first)
    const nav = document.getElementById('post-nav');
    const link = (art, cls, label) => {
      const l = el('a', cls);
      l.href = `article.html?a=${encodeURIComponent(art.slug)}`;
      l.append(el('span', 'mono', label), document.createTextNode(art.title));
      return l;
    };
    if (articles[i + 1]) nav.appendChild(link(articles[i + 1], 'prev', '← Previous'));
    if (articles[i - 1]) nav.appendChild(link(articles[i - 1], 'next', 'Next →'));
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
