import type {
  CartItem,
  PaymentMethod,
  Product,
  ProductCategory,
  ShippingMethod,
} from '../data/seedCatalog.ts';

export type PriceRangeFilter = 'all' | 'under-60' | '60-to-200' | 'over-200';
export type SortMode = 'featured' | 'price-asc' | 'price-desc';

export interface CatalogFilterOptions {
  category: 'Todos' | ProductCategory;
  onlyInStock: boolean;
  priceRange: PriceRangeFilter;
  searchQuery: string;
  sortMode: SortMode;
  includeUnpublished?: boolean;
}

export interface CheckoutSummary {
  subtotal: number;
  couponDiscount: number;
  transferDiscount: number;
  totalDiscount: number;
  shippingCost: number;
  total: number;
  couponApplied: boolean;
}

export interface AdminKpis {
  publishedCount: number;
  totalUnits: number;
  lowStockCount: number;
}

export const ALLOWED_CATEGORIES: ProductCategory[] = [
  'Celulares',
  'Fundas y Cargadores',
  'Auriculares',
  'Notebooks y Hubs',
];

export const SHIPPING_PRICES: Record<ShippingMethod, number> = {
  moto: 4500,
  andreani: 6900,
  sucursal: 0,
};

export function formatARS(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return '$' + safe.toLocaleString('es-AR');
}

export function getStockBadgeLabel(product: Pick<Product, 'stockCount'>): {
  label: string;
  low: boolean;
  out: boolean;
} {
  if (product.stockCount <= 0) {
    return { label: 'Sin stock', low: true, out: true };
  }
  if (product.stockCount < 5) {
    return { label: 'Últimas unidades', low: true, out: false };
  }
  return { label: 'En stock', low: false, out: false };
}

export function filterAndSortProducts(
  products: Product[],
  options: CatalogFilterOptions
): Product[] {
  const q = options.searchQuery.trim().toLowerCase();

  let filtered = products.filter((p) => {
    if (!options.includeUnpublished && !p.published) return false;
    if (options.category !== 'Todos' && p.category !== options.category) return false;
    if (options.onlyInStock && p.stockCount < 5) return false;
    if (options.priceRange === 'under-60' && p.price > 60000) return false;
    if (options.priceRange === '60-to-200' && (p.price < 60000 || p.price > 200000)) return false;
    if (options.priceRange === 'over-200' && p.price <= 200000) return false;
    if (
      q &&
      !p.name.toLowerCase().includes(q) &&
      !p.subtitle.toLowerCase().includes(q) &&
      !p.category.toLowerCase().includes(q) &&
      !p.sku.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  if (options.sortMode === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (options.sortMode === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  } else {
    filtered = [...filtered].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  return filtered;
}

export function getCategoryCounts(products: Product[]): Record<'Todos' | ProductCategory, number> {
  const published = products.filter((p) => p.published);
  const counts: Record<'Todos' | ProductCategory, number> = {
    Todos: published.length,
    Celulares: 0,
    'Fundas y Cargadores': 0,
    Auriculares: 0,
    'Notebooks y Hubs': 0,
  };

  for (const p of published) {
    if (p.category in counts) {
      counts[p.category] += 1;
    }
  }
  return counts;
}

export function addToCartItems(items: CartItem[], nextItem: Omit<CartItem, 'qty'>, qtyToAdd = 1): CartItem[] {
  const safeQty = Math.max(1, Math.floor(qtyToAdd));
  const existing = items.find((entry) => entry.cartKey === nextItem.cartKey);
  if (existing) {
    return items.map((entry) =>
      entry.cartKey === nextItem.cartKey ? { ...entry, qty: entry.qty + safeQty } : entry
    );
  }
  return [...items, { ...nextItem, qty: safeQty }];
}

export function updateCartItemQty(items: CartItem[], cartKey: string, delta: number): CartItem[] {
  return items
    .map((entry) => (entry.cartKey === cartKey ? { ...entry, qty: entry.qty + delta } : entry))
    .filter((entry) => entry.qty > 0);
}

export function getCartTotals(items: CartItem[]): { itemCount: number; subtotal: number } {
  return items.reduce(
    (acc, item) => ({
      itemCount: acc.itemCount + item.qty,
      subtotal: acc.subtotal + item.price * item.qty,
    }),
    { itemCount: 0, subtotal: 0 }
  );
}

export function calculateCheckoutTotals(params: {
  items: CartItem[];
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  couponCode: string;
}): CheckoutSummary {
  const { subtotal } = getCartTotals(params.items);
  const normalizedCoupon = params.couponCode.trim().toUpperCase();
  const couponApplied = normalizedCoupon === 'RALO10';
  const couponDiscount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const transferDiscount = params.paymentMethod === 'transfer' ? Math.round(afterCoupon * 0.1) : 0;
  const totalDiscount = couponDiscount + transferDiscount;
  const shippingCost = params.items.length > 0 ? SHIPPING_PRICES[params.shippingMethod] : 0;
  const total = Math.max(0, subtotal - totalDiscount) + shippingCost;

  return {
    subtotal,
    couponDiscount,
    transferDiscount,
    totalDiscount,
    shippingCost,
    total,
    couponApplied,
  };
}

export function computeAdminKpis(products: Product[]): AdminKpis {
  return products.reduce(
    (acc, p) => {
      if (p.published) acc.publishedCount += 1;
      acc.totalUnits += Math.max(0, p.stockCount);
      if (p.stockCount < 5) acc.lowStockCount += 1;
      return acc;
    },
    { publishedCount: 0, totalUnits: 0, lowStockCount: 0 }
  );
}

export function sanitizeProductInput(input: {
  sku: string;
  name: string;
  subtitle?: string;
  category: string;
  price: number;
  stockCount: number;
  published: boolean;
  image: string;
  description?: string;
}): Omit<Product, 'id'> {
  const cleanCategory = ALLOWED_CATEGORIES.includes(input.category as ProductCategory)
    ? (input.category as ProductCategory)
    : 'Celulares';

  const cleanName = input.name.trim().slice(0, 120) || 'Producto RALO';
  const cleanSku = (input.sku.trim().toUpperCase() || `RALO-${Date.now().toString().slice(-4)}`).slice(0, 40);
  const cleanDescription = (input.description ?? '').trim().slice(0, 1500);
  const cleanSubtitle =
    (input.subtitle?.trim() || cleanDescription.split('.')[0]?.trim() || `${cleanCategory} · Garantía RALO`)
      .slice(0, 180);

  return {
    sku: cleanSku,
    name: cleanName,
    subtitle: cleanSubtitle,
    category: cleanCategory,
    price: Math.max(1, Math.min(100000000, Math.round(Number(input.price) || 0))),
    stockCount: Math.max(0, Math.min(100000, Math.floor(Number(input.stockCount) || 0))),
    published: Boolean(input.published),
    image: input.image.trim().slice(0, 1000),
    description: cleanDescription,
  };
}
