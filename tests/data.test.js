// Tests for the product lookup and the product data.
// Run with: node --test
// No installs needed: this uses Node's built-in test runner.

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Load the extension's plain browser scripts the same way Chrome does:
// data/products.js first, then src/data.js, in one shared scope.
const root = path.join(__dirname, '..');
const code = ['data/products.js', 'src/data.js']
  .map((file) => fs.readFileSync(path.join(root, file), 'utf8'))
  .join('\n');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(
  code + '\nthis.data = TrueCostData; this.products = TRUECOST_PRODUCTS; this.estimates = TRUECOST_CATEGORY_ESTIMATES;',
  sandbox
);
const { data, products, estimates } = sandbox;

test('guesses the category from whole words in the title', () => {
  const cases = {
    'Nike Air Zoom Pegasus Running Shoes': 'shoes',
    'Dell XPS 13 Laptop': 'computers',
    'Apple iPhone 16 Pro': 'phones',
    "Levi's 527 Bootcut Jeans": 'clothing',
    'Summer Floral Dresses for Women': 'clothing',
    'Glad Trash Bags': 'single_use',
    'Keurig K-Cup Pods Variety Pack': 'single_use',
    'TP-Link Wi-Fi Router': 'networking',
    'LEGO Classic Bricks': 'toys',
    'CeraVe Moisturizing Cream': 'beauty',
    'IKEA Sofa Couches': 'furniture',
    "Hanes Men's Pullover Sweatshirt": 'clothing',
    'Champion Sweatpants': 'clothing',
    'Waterproof Raincoat': 'clothing',
    'Velvet Armchair': 'furniture',
    'Floating Bookshelves Set of 3': 'furniture',
  };
  for (const [title, expected] of Object.entries(cases)) {
    assert.strictEqual(data.guessCategory(title), expected, title);
  }
});

test('does not match parts of words', () => {
  const cases = {
    'Apple AirPods Pro (2nd Generation)': 'unknown', // not "pod"
    'Sony Wireless Headphones': 'unknown', // not "phone"
    'Embedded Systems Textbook': 'unknown', // not "bed"
    'Manfrotto Tripod': 'unknown', // not "pod"
    'Running Shorts for Men': 'clothing', // not shoes
    'Nintendo Switch Game': 'toys', // not networking
    'Mesh Office Chair': 'furniture',
  };
  for (const [title, expected] of Object.entries(cases)) {
    assert.strictEqual(data.guessCategory(title), expected, title);
  }
});

test('empty title is unknown', () => {
  assert.strictEqual(data.guessCategory(''), 'unknown');
  assert.strictEqual(data.guessCategory(null), 'unknown');
});

test('lookup finds an exact product by ASIN, in any case', () => {
  const asin = Object.keys(products)[0];
  const result = data.lookup(asin.toLowerCase(), 'anything');
  assert.strictEqual(result.isEstimate, false);
  assert.strictEqual(result.product, products[asin]);
});

test('lookup falls back to a category estimate', () => {
  const result = data.lookup('B000000000', 'Trail Running Shoes');
  assert.strictEqual(result.isEstimate, true);
  assert.strictEqual(result.product, estimates.shoes);
  assert.ok(result.label);
});

test('lookup with no ASIN and an unknown title still gives an estimate', () => {
  const result = data.lookup(null, 'Something nobody sells');
  assert.strictEqual(result.product, estimates.unknown);
});

// The data checks below catch typos in data/products.js, which would
// otherwise show "undefined" or wrong totals on the card.
const FOOTPRINTS = ['greenhouse_footprint', 'energy_footprint', 'water_footprint', 'waste_footprint', 'ozone_footprint'];

function checkEntry(name, entry) {
  for (const key of FOOTPRINTS) {
    const f = entry[key];
    if (!f) continue;
    assert.ok(typeof f.usage === 'number' && f.usage >= 0, `${name}: ${key}.usage`);
    assert.ok(typeof f.unit === 'string' && f.unit, `${name}: ${key}.unit`);
  }
  const sum = FOOTPRINTS.reduce((total, key) => total + ((entry[key] && entry[key].cost) || 0), 0);
  assert.ok(Math.abs(sum - entry.total_footprint_cost) < 0.015,
    `${name}: total_footprint_cost ${entry.total_footprint_cost} but costs add up to ${sum.toFixed(2)}`);
}

test('every product has a name, a known category and valid numbers', () => {
  for (const [asin, product] of Object.entries(products)) {
    assert.match(asin, /^[A-Z0-9]{10}$/, `${asin}: ASIN must be 10 capital letters or digits`);
    assert.ok(product.name, `${asin}: name`);
    assert.ok(estimates[product.category], `${asin}: category "${product.category}" has no estimate`);
    checkEntry(asin, product);
  }
});

test('every category estimate has a label and valid numbers', () => {
  for (const [category, estimate] of Object.entries(estimates)) {
    assert.ok(estimate.label, `${category}: label`);
    checkEntry(category, estimate);
  }
});
