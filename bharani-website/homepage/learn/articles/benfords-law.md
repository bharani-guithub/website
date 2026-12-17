Priya is an internal auditor at a regional distributor with **5,000 vendor invoices** a year. After reading about [shell company schemes](article.html?a=shell-company-schemes), she wants a quick way to spot invoices worth a closer look. She doesn't have time to examine all 5,000. One of the oldest tools in forensic accounting can point her in the right direction: **Benford's Law**.

## The surprising pattern

You might expect the first digits of real-world numbers to be spread evenly, with each digit from 1 to 9 leading about 11% of the time. They aren't. In many naturally occurring data sets, **smaller leading digits are far more common**. About 30% of numbers start with 1, and fewer than 5% start with 9.

The physicist Frank Benford documented the pattern in 1938 across data as different as river areas, populations and street addresses. In the 1990s, accounting professor Mark Nigrini showed how auditors could use it to test financial data.

> Expected share of first digit *d* = log₁₀(1 + 1/*d*)

| First digit | Expected share |
|---|---|
| 1 | 30.1% |
| 2 | 17.6% |
| 3 | 12.5% |
| 4 | 9.7% |
| 5 | 7.9% |
| 6 | 6.7% |
| 7 | 5.8% |
| 8 | 5.1% |
| 9 | 4.6% |

## Why it happens

Think of a small invoice growing over time. To go from $100 to $200, it has to double, so it spends a long time with a leading 1. Going from $900 to $1,000 takes only an 11% increase, so it passes through the 9s quickly. When numbers span several **orders of magnitude** and grow by percentages, the lower digits naturally dominate.

## Why fraud breaks the pattern

People who invent numbers don't think in logarithms. When fraudsters make up invoices or expense claims, they tend to:

- Spread digits **too evenly**, because they think that looks random
- Keep amounts **just below approval limits**, such as $4,900 when anything over $5,000 needs a second signature
- **Repeat** the same amounts, because they're easier to remember

These habits create spikes that stand out against Benford's expected curve.

## Priya's test

Priya exports a year of invoice amounts and compares the first digits to Benford's expectations. Here are digits 1 to 5:

| First digit | Expected share | Actual share |
|---|---|---|
| 1 | 30.1% | 29.4% |
| 2 | 17.6% | 17.1% |
| 3 | 12.5% | 12.2% |
| 4 | 9.7% | 13.9% |
| 5 | 7.9% | 6.3% |

Most digits are close, but **digit 4 is high and digit 5 is low**. That's about 200 more invoices than expected starting with 4. She remembers the company's **$5,000 approval limit**. Then she runs a **first-two-digits** test, which narrows the spike to amounts starting with **48 and 49**. Most are $4,800 to $4,999 invoices from three vendors, all set up by the same employee.

## When Benford's Law works, and when it doesn't

It fits data that:

- Spans **several orders of magnitude** (for example, invoices from $10 to $100,000)
- Comes from **natural activity** such as sales, expenses, payments or account balances
- Has **enough records**, generally at least several hundred

It doesn't fit data that is:

- **Assigned**, such as check numbers, invoice numbers or ZIP codes
- **Capped or floored**, such as per diem amounts or fixed-price items
- In a **narrow range**, such as employee hourly rates

## A spike is a lead, not proof

A deviation from Benford's Law tells you **where to look**, not what happened. A legitimate monthly subscription of $4,950 could cause the same spike. Priya's next step is to pull those invoices and check them the way she'd test any suspicious vendor: approvals, receiving records and whether the vendor's address matches an employee's.

## Key takeaways

- In many natural data sets, numbers starting with **1 appear about 30%** of the time and numbers starting with **9 under 5%**.
- Invented numbers often **break this pattern**, especially near approval limits.
- Start with a **first-digit** test, then use **first-two-digits** to zoom in on specific amount ranges.
- Use it on **large, natural** data sets; don't use it on **assigned or capped** numbers.
- A deviation is a **reason to investigate**, never a conclusion on its own.
