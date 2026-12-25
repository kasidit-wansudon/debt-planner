# Debt Planner

A Thai planner for paying off debts: enter each debt with its rate and minimum payment, compare paying only the minimum
with a fixed monthly budget, and see the months, the interest and the balance over time. Started in July 2025 as a
learning project.

Live: <https://debt-planner-oak.vercel.app>

Everything runs in the browser and is saved there (local storage). There are no accounts and nothing is sent anywhere.
Another browser or device starts empty.

## How it calculates

- Interest is charged once a month: balance × yearly rate / 12. Unpaid interest is added to the balance.
- **Minimum plan:** every debt gets its own minimum. Money freed by a paid debt is not used.
- **Accelerated plan:** the whole budget is used every month. After the minimums the rest goes to one debt:
  highest rate first (avalanche), smallest balance first (snowball), or your own order.
- A debt that is still open after 50 years is reported as never paid.

Banks calculate by day and add fees, so real figures differ. This is an estimate, not financial advice.

## Run

Node 20.19 or newer. React, Vite, Tailwind CSS, ECharts.

```bash
npm ci
npm run dev     # http://localhost:5173
npm test        # the rules in src/utils
npm run lint
npm run build   # writes dist/
```

A push to `main` publishes through Vercel.

`backend/` once held a server with accounts. It stored passwords as plain text and did not check who asked for the data,
so it was retired in December 2026. What is left only answers "410 Gone", for places where it is still deployed.
