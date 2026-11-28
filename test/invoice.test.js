const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function compare(order, expectedInvoice, expectedLineTax, expectedCheckout) {
  const printed = invoice.computeInvoiceFigures(order);
  const billed = pricing.computeTotals(order.items, order.coupon);
  const { subtotal, discount, tax, cgst, sgst, total } = printed;
  assert.deepEqual({ subtotal, discount, tax, cgst, sgst, total }, expectedInvoice);
  assert.deepEqual(printed.rows.map(row => [row.gstPercent, row.lineTax]), expectedLineTax);
  assert.deepEqual(
    { discount: billed.discount, tax: billed.tax, total: billed.total },
    expectedCheckout
  );
}

test('#1001 prints each HSN slab', () => {
  const items = [
    { name: 'Rice', hsn: '1006', price: 100, qty: 2 },
    { name: 'Butter', hsn: '0405', price: 100, qty: 1 }
  ];
  compare({ items, coupon: '' },
    { subtotal: 300, discount: 0, tax: 22, cgst: 11, sgst: 11, total: 322 },
    [[5, 10], [12, 12]],
    { discount: 0, tax: 22, total: 322 });
});

test('#1002 applies SAVE10 before GST', () => {
  // Pin the coupon calculation independently of the missing-rate fallback.
  const items = [{ name: 'Rice', hsn: '1006', gstRate: 5, price: 640, qty: 1 }];
  compare({ items, coupon: 'SAVE10' },
    { subtotal: 640, discount: 64, tax: 28.8, cgst: 14.4, sgst: 14.4, total: 604.8 },
    [[5, 28.8]],
    { discount: 64, tax: 28.8, total: 604.8 });
});

test('#1004 honors the SAVE10 cap', () => {
  const items = [{ name: 'Groundnut oil', hsn: '1508', price: 1120, qty: 2 }];
  compare({ items, coupon: 'SAVE10' },
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 },
    [[5, 104.5]],
    { discount: 150, tax: 104.5, total: 2194.5 });
});

test('CURRENT BEHAVIOUR: #1008 agrees at 18% without a coupon', () => {
  const items = [
    { name: 'Tea', hsn: '0902', price: 140, qty: 1 },
    { name: 'Sherbet', hsn: '2106', price: 180, qty: 2 }
  ];
  compare({ items, coupon: '' },
    { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 },
    [[18, 25.2], [18, 64.8]],
    { discount: 0, tax: 90, total: 590 });
});

test('mixed HSN slabs share the capped discount before GST', () => {
  const items = [
    { name: 'Rice', hsn: '1006', price: 500, qty: 2 },
    { name: 'Butter', hsn: '0405', price: 1000, qty: 1 }
  ];
  compare({ items, coupon: 'SAVE10' },
    { subtotal: 2000, discount: 150, tax: 157.25, cgst: 78.63, sgst: 78.62, total: 2007.25 },
    [[5, 46.25], [12, 111]],
    { discount: 150, tax: 157.25, total: 2007.25 });
});
