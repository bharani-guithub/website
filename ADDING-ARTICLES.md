# Adding an article to the Learn section

Articles live in `bharani-website/homepage/learn/`. Adding one takes three steps, and you can do all of them in the GitHub website without any tools.

## The weekly routine

- **During the week:** add each new article to the `drafts` branch. Netlify builds a free preview of that branch (no credits used), so you can read each article on the preview link before it goes live.
- **Once a week:** merge `drafts` into `main` (on GitHub: Pull requests → New → base `main`, compare `drafts` → Create → Merge). That's one production publish for the whole week's articles.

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

## Key takeaways

- Three to five short bullet points.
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
- `category` is one of the topics: Accounting, Valuation, Auditing, Fraud. A new category gets a filter button and homepage section automatically (it uses the default navy color until a color is added for it in `style.css`).
- Keep the comma between entries, and no comma after the last one.

## 3. Put it in the reading order

Open `learn/series.json`. Each topic has a list of article slugs **in the order a reader should read them**. Add the new slug where it belongs:

```json
"Accounting": [
  "debits-and-credits",
  "bank-reconciliations",
  "revenue-recognition-606"
]
```

- Put it **anywhere** in the list: at the end, or between two existing articles if it's a building block they need. Part numbers ("Part 2 of 3") and the Previous / Next links update automatically, so nothing else ever needs renumbering.
- `path` at the top sets the order of the topics themselves (Accounting → Valuation → Auditing → Fraud). When a reader finishes the last article in a topic, "Next" takes them to Part 1 of the next topic.
- An article you forget to add here still shows on the site; it just has no part number and sorts last in its topic.

## How readers see the order

- Each article shows "Part X of Y" next to its topic, and Previous / Next follow the reading order.
- On the All articles page, "All" lists newest first; picking a topic lists that topic in reading order.
- On the homepage, each topic section lists its articles in reading order. The featured article is always the newest.
