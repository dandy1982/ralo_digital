import { useState } from 'react';
import { MessageCircle, SearchX, ShoppingCart } from 'lucide-react';
import {
  RALO_CONTACT,
  type Product,
  type ProductCategory,
} from '../data/seedCatalog.ts';
import {
  filterAndSortProducts,
  formatARS,
  getCategoryCounts,
  getStockBadgeLabel,
  type PriceRangeFilter,
  type SortMode,
} from '../utils/ecommerce.ts';
import type { AppView } from './Navbar.tsx';
import { ProductImage } from './ProductImage.tsx';

interface CatalogViewProps {
  products: Product[];
  activeCategory: 'Todos' | ProductCategory;
  searchQuery: string;
  onCategoryChange: (cat: 'Todos' | ProductCategory) => void;
  onResetAllFilters: () => void;
  onNavigate: (view: AppView) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const CATEGORIES: Array<'Todos' | ProductCategory> = [
  'Todos',
  'Celulares',
  'Fundas y Cargadores',
  'Auriculares',
  'Notebooks y Hubs',
];

export function CatalogView({
  products,
  activeCategory,
  searchQuery,
  onCategoryChange,
  onResetAllFilters,
  onNavigate,
  onOpenProduct,
  onAddToCart,
}: CatalogViewProps) {
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const counts = getCategoryCounts(products);
  const filtered = filterAndSortProducts(products, {
    category: activeCategory,
    onlyInStock,
    priceRange,
    searchQuery,
    sortMode,
  });

  const handleFullReset = () => {
    setOnlyInStock(false);
    setPriceRange('all');
    setSortMode('featured');
    onResetAllFilters();
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-dark-outline-variant mb-6">
        <div className="flex flex-col gap-1">
          <nav aria-label="Breadcrumb" className="text-sm text-dark-outline flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('storefront')}
              className="hover:text-electric-blue transition-colors"
            >
              Inicio
            </button>
            <span>/</span>
            <span className="text-dark-on-surface-variant">Catálogo completo</span>
          </nav>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold text-dark-on-surface">
            Catálogo de Productos
          </h1>
          <p className="text-sm text-dark-on-surface-variant tabular-nums">
            {filtered.length === 1
              ? '1 producto disponible'
              : `${filtered.length} productos disponibles`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="font-label text-xs text-dark-on-surface-variant">
            Ordenar por
          </label>
          <select
            id="sort-select"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="px-3 py-2 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface focus:border-electric-blue focus:outline-none"
          >
            <option value="featured">Destacados</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-base font-bold text-dark-on-surface">Filtros</h2>
            <button
              type="button"
              onClick={handleFullReset}
              className="font-label text-xs text-dark-primary hover:underline"
            >
              Limpiar
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-xs text-dark-outline uppercase tracking-wide mb-1">
              Categoría
            </span>
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`flex items-center justify-between px-3 py-2 rounded font-label text-xs transition-colors ${
                    active
                      ? 'bg-electric-blue text-on-electric-blue font-semibold'
                      : 'text-dark-on-surface-variant hover:bg-dark-surface-container'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="tabular-nums opacity-85">{counts[cat]}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-dark-outline-variant flex flex-col gap-2">
            <span className="font-label text-xs text-dark-outline uppercase tracking-wide">
              Disponibilidad
            </span>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-dark-on-surface">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="w-4 h-4 rounded accent-electric-blue"
              />
              <span>Solo stock inmediato</span>
            </label>
          </div>

          <div className="pt-4 border-t border-dark-outline-variant flex flex-col gap-2">
            <span className="font-label text-xs text-dark-outline uppercase tracking-wide">
              Rango de precio
            </span>
            {[
              { value: 'all', label: 'Todos los precios' },
              { value: 'under-60', label: 'Hasta $60.000' },
              { value: '60-to-200', label: '$60.000 a $200.000' },
              { value: 'over-200', label: 'Más de $200.000' },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-2 cursor-pointer text-sm text-dark-on-surface-variant"
              >
                <input
                  type="radio"
                  name="priceRange"
                  value={opt.value}
                  checked={priceRange === opt.value}
                  onChange={() => setPriceRange(opt.value as PriceRangeFilter)}
                  className="accent-electric-blue"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-dark-outline-variant flex flex-col gap-2">
            <span className="font-label text-xs text-dark-secondary">¿BUSCÁS UN MODELO?</span>
            <p className="text-xs text-dark-on-surface-variant">
              Consultá stock de equipos sellados o repuestos por WhatsApp.
            </p>
            <a
              href={RALO_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-neon-violet bg-dark-surface-container font-label text-xs text-dark-secondary hover:bg-dark-surface-container-high transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </aside>

        <section className="lg:col-span-9">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
            {filtered.length === 0 ? (
              <div className="col-span-full rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-10 text-center flex flex-col items-center gap-4">
                <SearchX className="w-10 h-10 text-dark-outline" />
                <p className="font-title font-semibold text-base text-dark-on-surface">
                  No encontramos productos con esos filtros
                </p>
                <button
                  type="button"
                  onClick={handleFullReset}
                  className="px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              filtered.map((product) => {
                const stockInfo = getStockBadgeLabel(product);
                return (
                  <article
                    key={product.id}
                    className="h-full rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden flex flex-col justify-between transition-colors hover:border-electric-blue"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="relative bg-dark-surface-container aspect-[4/3] overflow-hidden w-full text-left group"
                    >
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        category={product.category}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      <span
                        className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded font-label text-xs font-medium ${
                          stockInfo.out
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {stockInfo.label}
                      </span>
                    </button>

                    <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                      <header className="flex flex-col gap-1">
                        <span className="font-label text-xs text-dark-secondary">
                          {product.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenProduct(product)}
                          className="text-left font-title font-bold text-base text-dark-on-surface hover:text-electric-blue transition-colors"
                        >
                          {product.name}
                        </button>
                        <p className="text-sm text-dark-on-surface-variant">{product.subtitle}</p>
                      </header>
                      <footer className="pt-2 flex flex-col gap-3">
                        <p className="font-headline text-2xl font-bold text-dark-on-surface tabular-nums">
                          {formatARS(product.price)}
                        </p>
                        <button
                          type="button"
                          disabled={product.stockCount <= 0}
                          onClick={() => onAddToCart(product)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold transition-colors hover:bg-dark-primary-container disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          <span>Agregar al carrito</span>
                        </button>
                      </footer>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
