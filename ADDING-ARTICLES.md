# Adding an article to the Learn section

Articles live in `bharani-website/homepage/learn/`. Adding one takes two steps, and you can do both in the GitHub website without any tools.

## 1. Write the article

Create a new file in `learn/articles/`, named with short lowercase words joined by hyphens, ending in `.md`. For example: `bank-reconciliations.md`.

Write the article in Markdown. Don't add a title at the top; it comes from step 2.

```markdown
Opening paragraph that explains why this topic matters.

## A section heading

Normal text, with **bold** for key terms.

- A bullet point
- Another bullet point

> A highlighted key idea or formula

| Account | Debit | Credit |
|---|---|---|
| Cash | 1,000 | |
| Revenue | | 1,000 |
```

## 2. List the article

Open `learn/articles.json` and add an entry at the **top** of the list (the newest article goes first):

```json
  {
    "slug": "bank-reconciliations",
    "title": "Bank Reconciliations, Step by Step",
    "category": "Accounting",
    "summary": "One or two sentences that appear on the article card.",
    "date": "2027-01-15"
  },
```

- `slug` must match the file name, without `.md`.
- `category` can be an existing one (Accounting, Auditing, Fraud) or a new one; a new filter button appears automatically.
- Keep the comma between entries, and no comma after the last one.

Commit to the `main` branch, and Netlify publishes it within a couple of minutes. Reading time is calculated automatically, and the three newest articles show on the homepage.

Tip: each publish uses some of Netlify's free monthly credits, so add several articles in one commit when you can.
