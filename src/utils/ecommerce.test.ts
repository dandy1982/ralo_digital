import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SEED_PRODUCTS } from '../data/seedCatalog.ts';
import {
  addToCartItems,
  calculateCheckoutTotals,
  computeAdminKpis,
  filterAndSortProducts,
  formatARS,
  getCategoryCounts,
  sanitizeProductInput,
  updateCartItemQty,
} from './ecommerce.ts';

describe('RALO Digital ecommerce logic', () => {
  it('formats Argentine peso amounts cleanly without decimals', () => {
    assert.equal(formatARS(1499900), '$1.499.900');
    assert.equal(formatARS(48500), '$48.500');
    assert.equal(formatARS(0), '$0');
  });

  it('filters catalog by category, stock, price range, search, and sort order', () => {
    const phones = filterAndSortProducts(SEED_PRODUCTS, {
      category: 'Celulares',
      onlyInStock: false,
      priceRange: 'all',
      searchQuery: '',
      sortMode: 'price-asc',
    });
    assert.equal(phones.length, 3);
    assert.equal(phones[0].id, 'xiaomi-14-pro');
    assert.equal(phones[2].id, 'iphone-15-pro');

    const immediateOnly = filterAndSortProducts(SEED_PRODUCTS, {
      category: 'Todos',
      onlyInStock: true,
      priceRange: '60-to-200',
      searchQuery: '',
      sortMode: 'featured',
    });
    // auriculares-anc-pro has stockCount=3 so it should be excluded by onlyInStock (<5)
    assert.equal(immediateOnly.some((p) => p.id === 'auriculares-anc-pro'), false);
    assert.equal(immediateOnly.some((p) => p.id === 'powerbank-magsafe-10k'), true);
  });

  it('computes category counts across published products', () => {
    const counts = getCategoryCounts(SEED_PRODUCTS);
    assert.equal(counts.Todos, 9);
    assert.equal(counts.Celulares, 3);
    assert.equal(counts['Fundas y Cargadores'], 4);
    assert.equal(counts.Auriculares, 1);
    assert.equal(counts['Notebooks y Hubs'], 1);
  });

  it('updates cart quantities and calculates RALO10 + transfer + shipping totals', () => {
    let cart = addToCartItems([], {
      cartKey: 'cargador-gan-65w',
      productId: 'cargador-gan-65w',
      name: 'Cargador GaN 65W',
      price: 50000,
      image: 'x',
    }, 2);
    assert.equal(cart[0].qty, 2);

    cart = updateCartItemQty(cart, 'cargador-gan-65w', -1);
    assert.equal(cart[0].qty, 1);

    // Subtotal 50.000 -> RALO10 (-5.000) -> afterCoupon 45.000 -> transfer (-4.500) -> 40.500 + Moto 4.500 = 45.000
    const summary = calculateCheckoutTotals({
      items: cart,
      shippingMethod: 'moto',
      paymentMethod: 'transfer',
      couponCode: ' ralo10 ',
    });

    assert.equal(summary.subtotal, 50000);
    assert.equal(summary.couponApplied, true);
    assert.equal(summary.couponDiscount, 5000);
    assert.equal(summary.transferDiscount, 4500);
    assert.equal(summary.shippingCost, 4500);
    assert.equal(summary.total, 45000);
  });

  it('computes admin KPIs and sanitizes product payloads to blueprint bounds', () => {
    const kpis = computeAdminKpis(SEED_PRODUCTS);
    assert.equal(kpis.publishedCount, 9);
    assert.equal(kpis.lowStockCount, 1); // auriculares-anc-pro has 3

    const clean = sanitizeProductInput({
      sku: '  ralo-test-99  ',
      name: '   Teclado Mecánico RALO   ',
      category: 'InvalidCat',
      price: 89900.4,
      stockCount: -3,
      published: true,
      image: 'https://example.com/a.jpg',
      description: 'Switches táctiles silenciosos. Garantía 6 meses.',
    });

    assert.equal(clean.sku, 'RALO-TEST-99');
    assert.equal(clean.category, 'Celulares');
    assert.equal(clean.stockCount, 0);
    assert.equal(clean.subtitle, 'Switches táctiles silenciosos');
  });
});
