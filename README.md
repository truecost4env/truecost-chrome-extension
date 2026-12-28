# TrueCost — Environmental Impact Tracker

A Chrome extension that shows the **environmental cost** of products while you shop on Amazon — carbon, water, energy, and waste — right on the product page.

Built at the [2016 CleanWeb Hackathon](http://devpost.com/software/truecost), rebuilt for Manifest V3 in 2026.

[![Watch the demo](http://img.youtube.com/vi/7tInzzamB-A/0.jpg)](http://www.youtube.com/watch?v=7tInzzamB-A)

## What it does

- Adds an **impact card** to Amazon product pages, next to "Add to Cart".
- Shows carbon, energy, water, waste, and ozone figures for the product.
- Suggests **greener alternatives** in the same category.
- A **dashboard** (toolbar icon) tracks your totals and browsing history.
- Works on 16 Amazon regions (`.com`, `.co.uk`, `.ca`, `.de`, and more).

## Install (takes 2 minutes)

1. Download this project:
   ```bash
   git clone https://github.com/truecost4env/truecost-chrome-extension.git
   ```
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (top-right switch).
4. Click **Load unpacked** and pick the `truecost-chrome-extension` folder.
5. Open any product on [amazon.com](https://www.amazon.com) — the card appears.

> No build step. No npm install. It's plain HTML/CSS/JS.

## How it works

When you open a product page, the extension reads the product's ID (ASIN) from
the URL. If that product is in our database (`data/products.js`) you see exact
figures; otherwise it guesses the category from the title and shows an estimate
(marked with an **Estimate** badge, and a note saying which category average it uses).

If Amazon changes its page layout and there's no "Add to Cart" area to sit next
to, the card shows in the bottom-right corner instead.

Each view is added to your dashboard totals. Reloading the same page won't
double-count it.

## The dashboard

Click the TrueCost icon in the toolbar:

- **Dashboard tab** — your cumulative carbon, water, waste, energy, and offset donations.
- **History tab** — every product you've viewed, newest first. Click one to reopen it.
- **Toggle** (top-right) — turn the extension on or off.
- **Reset Stats** — clears your totals and history.

Use **⚙ Settings** (bottom of the popup) to hide impact categories or change
how many history items to keep.

## Run the tests

```bash
node --test
```

No installs needed: it uses Node's built-in test runner (Node 18 or newer).
The tests check category guessing, product lookups, and that every entry in
`data/products.js` has valid numbers. GitHub Actions runs them on every pull request.

## Project layout

```
manifest.json        Extension config (Manifest V3)
data/products.js     Product database + category estimates
src/content.js       Injects the impact card into pages
src/data.js          Looks up products / guesses categories
src/background.js     Service worker — tracks stats + history
popup/               The toolbar dashboard
options/             The settings page
icons/               Extension icons
tests/               Tests (node --test)
```

## Where the data comes from

Manufacturer sustainability reports (Nike, Dell, HP, Apple, Samsung, Levi
Strauss) and the EU Product Environmental Footprint (PEF) methodology. Numbers
are estimates, not exact measurements.

## License

MIT — see [LICENSE](LICENSE).
