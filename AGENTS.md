# Repository Guidelines

## Project structure

ShopLedger is an Express point-of-sale app with inventory, a Khata credit ledger, and printable GST invoices. Start with [the architecture diagram](docs/architecture.svg) for the order flow.

- `server.js` serves the browser assets, mounts the four routers in `routes/` under `/api`, and handles the printable invoice at `/orders/:id/invoice`.
- `lib/` contains business logic. Checkout uses `pricing.js`, `coupons.js`, and `tax.js`. The printable invoice and reconciliation report both use `invoice.js` to recalculate figures.
- `public/` contains HTML, CSS, and browser JavaScript. `config.js` defines shop details, GST slabs, coupon rules, and the default port.
- `lib/store.js` reads and writes `data/db.json`. Use a disposable checkout for manual sales and settlements because both update this file.

## Development commands

- `npm install` installs the dependencies.
- `npm start` runs the server at `http://localhost:3000` by default. Use `PORT=3001 npm start` to select another port. Browser assets are served directly without a build step.
- `npm test` runs a placeholder that exits with status 1. The repository has no automated test suite, coverage target, or established test filename convention.

## Coding style

Follow the surrounding CommonJS style with `require()`, `module.exports` or `exports`, two-space indentation, single quotes, and semicolons. Use lowercase module filenames and camelCase function names such as `computeTotals`. Keep request parsing and HTTP responses in routers and put reusable calculations in `lib/`. There is no configured formatter or lint script.

## Checking billing changes

Use a cart containing two GST slabs and a capped percentage coupon. Record the preview, saved order, and printable invoice amounts for subtotal, discount, GST, and total. For a Khata sale, also compare the change in customer balance with the saved order total. Include any discrepancy in the review notes.

## Commits and pull requests

History uses short, descriptive, usually lowercase subjects such as `invoice page for accountant`. Keep each commit focused. In a pull request, describe the affected workflow, link the ticket when available, and list the checks performed. Include a screenshot for a visible UI change or before-and-after amounts for a billing change.
