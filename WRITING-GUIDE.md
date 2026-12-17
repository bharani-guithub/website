# Writing guide (for Bharani and for Claude)

This repo is Bharani Kumar's personal site: plain-English articles on accounting, valuation, auditing and fraud. The site root is `bharani-website/homepage/`, hosted on Netlify.

## Rules

- **Don't change the design.** No edits to colors, fonts, spacing or layout in `style.css`, `learn/learn.css` or the HTML unless Bharani explicitly asks.
- **New articles go on the `drafts` branch, never `main`.** Netlify previews `drafts` for free; every deploy of `main` costs 15 credits. Bharani merges `drafts` into `main` once a week.
- Every article follows `ADDING-ARTICLES.md`: the Markdown file, the entry at the top of `learn/articles.json`, and the slug in the right place in `learn/series.json`.

## Reading order (`learn/series.json`)

- `path` is the topic order: Accounting → Valuation → Auditing → Fraud.
- Each topic's list is the order to read its articles. Part numbers and Previous / Next links come from it, so insert new slugs where they belong; nothing is ever renumbered.
- Before writing, read the articles just before where the new one goes, so it builds on them and doesn't repeat them. Link back where useful, like `[Debits and Credits](article.html?a=debits-and-credits)`.

## Article style (match the existing articles)

- 550 to 900 words. No title in the Markdown (it comes from `articles.json`).
- Open with a short, concrete scenario or question, often with a named person ("Leo is the controller at…").
- `##` section headings, `###` for sub-steps. **Bold** key terms the first time they appear.
- A worked example with real-looking numbers; tables for journal entries and comparisons (first column is the label, the rest are numbers).
- One or two `>` blockquotes for the key idea or formula.
- Close the example ("Back to Anita…"), then end with `## Key takeaways`: three to five bullets.
- US standards (ASC, AICPA, PCAOB, ACFE) cited by name and number. Plain English; explain any jargon. Educational, not advice.
- `summary` in `articles.json` is one or two sentences; `date` is the day it was written (YYYY-MM-DD).
