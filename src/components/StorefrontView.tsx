import { useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Headphones,
  MessageCircle,
  SearchX,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Verified,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  HERO_IMAGE_URL,
  RALO_CONTACT,
  SERVICE_BANNER_IMAGE_URL,
  type Product,
  type ProductCategory,
} from '../data/seedCatalog.ts';
import { filterAndSortProducts, formatARS, getStockBadgeLabel } from '../utils/ecommerce.ts';
import type { AppView } from './Navbar.tsx';
import { ProductImage } from './ProductImage.tsx';

interface StorefrontViewProps {
  products: Product[];
  searchQuery: string;
  onResetSearch: () => void;
  onNavigate: (view: AppView, category?: 'Todos' | ProductCategory) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const FILTER_TABS: Array<'Todos' | ProductCategory> = [
  'Todos',
  'Celulares',
  'Fundas y Cargadores',
  'Auriculares',
  'Notebooks y Hubs',
];

export function StorefrontView({
  products,
  searchQuery,
  onResetSearch,
  onNavigate,
  onOpenProduct,
  onAddToCart,
}: StorefrontViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ProductCategory>('Todos');

  const visibleProducts = filterAndSortProducts(products, {
    category: selectedCategory,
    onlyInStock: false,
    priceRange: 'all',
    searchQuery,
    sortMode: 'featured',
  }).slice(0, 6);

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pt-6 pb-12 lg:py-16">
        <div className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col items-start gap-6">
            <span className="font-label text-xs font-semibold uppercase tracking-widest text-dark-primary">
              RALO Digital · Tienda & Laboratorio
            </span>
            <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-dark-on-surface text-balance">
              Tecnología y accesorios para tu día a día
            </h1>
            <p className="text-base text-dark-on-surface-variant max-w-prose leading-relaxed text-pretty">
              Celulares seleccionados, cargadores de carga rápida, fundas protectoras y laboratorio de reparación con garantía escrita.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'Todos')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container transition-colors"
              >
                <span>Ver catálogo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('service')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded border border-neon-violet bg-dark-surface-container text-dark-secondary font-label text-sm font-semibold hover:bg-dark-surface-container-high transition-colors"
              >
                <Wrench className="w-4 h-4" />
                <span>Reparar mi equipo</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 h-full bg-dark-surface-container">
            <ProductImage
              src={HERO_IMAGE_URL}
              alt="Selección de smartphones y accesorios de tecnología en RALO Digital"
              category="Celulares"
              className="w-full h-72 sm:h-96 lg:h-[440px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-headline text-2xl font-bold text-dark-on-surface">
              Categorías principales
            </h2>
            <p className="text-sm text-dark-on-surface-variant">
              Elegí lo que buscás para tu equipo
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          <button
            type="button"
            onClick={() => onNavigate('catalog', 'Celulares')}
            className="group h-full text-left rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col items-start justify-between gap-5 transition-colors hover:border-electric-blue hover:bg-dark-surface-container"
          >
            <div className="w-12 h-12 rounded-full border-2 border-electric-blue bg-dark-surface-container-lowest flex items-center justify-center text-dark-primary">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-title font-bold text-base text-dark-on-surface group-hover:text-electric-blue transition-colors">
                Celulares
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                iPhone, Samsung y Xiaomi con garantía
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('catalog', 'Fundas y Cargadores')}
            className="group h-full text-left rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col items-start justify-between gap-5 transition-colors hover:border-electric-blue hover:bg-dark-surface-container"
          >
            <div className="w-12 h-12 rounded-full border-2 border-electric-blue bg-dark-surface-container-lowest flex items-center justify-center text-dark-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-title font-bold text-base text-dark-on-surface group-hover:text-electric-blue transition-colors">
                Fundas y Cargadores
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                MagSafe, GaN 65W y templados 9H
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('catalog', 'Auriculares')}
            className="group h-full text-left rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col items-start justify-between gap-5 transition-colors hover:border-electric-blue hover:bg-dark-surface-container"
          >
            <div className="w-12 h-12 rounded-full border-2 border-electric-blue bg-dark-surface-container-lowest flex items-center justify-center text-dark-primary">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-title font-bold text-base text-dark-on-surface group-hover:text-electric-blue transition-colors">
                Auriculares
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                Audio inalámbrico y cancelación ANC
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('service')}
            className="group h-full text-left rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col items-start justify-between gap-5 transition-colors hover:border-neon-violet hover:bg-dark-surface-container"
          >
            <div className="w-12 h-12 rounded-full border-2 border-neon-violet bg-dark-surface-container-lowest flex items-center justify-center text-dark-secondary">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-title font-bold text-base text-dark-on-surface group-hover:text-dark-secondary transition-colors">
                Servicio Técnico
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                Pantallas, baterías y placas en el día
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-headline text-2xl font-bold text-dark-on-surface">
              Productos destacados
            </h2>
            <p className="text-sm text-dark-on-surface-variant">
              Stock inmediato con envío en el día y cuotas sin interés
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por categoría">
            {FILTER_TABS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded font-label text-xs font-medium transition-colors ${
                    active
                      ? 'bg-electric-blue text-on-electric-blue'
                      : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:border-electric-blue'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigate('catalog', selectedCategory)}
              className="px-3.5 py-2 rounded border border-dark-outline-variant text-dark-primary font-label text-xs hover:border-electric-blue transition-colors"
            >
              Ver todo
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {visibleProducts.length === 0 ? (
            <div className="col-span-full rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-10 text-center flex flex-col items-center gap-4">
              <SearchX className="w-10 h-10 text-dark-outline" />
              <p className="font-title font-semibold text-base text-dark-on-surface">
                No encontramos productos para esa búsqueda
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Todos');
                  onResetSearch();
                }}
                className="px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold"
              >
                Ver todo el catálogo
              </button>
            </div>
          ) : (
            visibleProducts.map((product) => {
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

      {/* Servicio Técnico Banner */}
      <section id="servicio-tecnico" className="max-w-7xl mx-auto px-4 lg:px-8 pb-16">
        <div className="rounded-lg bg-dark-surface-container-low border border-neon-violet overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 h-full bg-dark-surface-container">
            <ProductImage
              src={SERVICE_BANNER_IMAGE_URL}
              alt="Laboratorio de servicio técnico RALO Digital"
              category="Notebooks y Hubs"
              className="w-full h-72 sm:h-96 lg:h-[420px] object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col items-start gap-5">
            <span className="font-label text-xs font-semibold uppercase tracking-widest text-dark-secondary">
              Laboratorio Especializado
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-dark-on-surface text-balance">
              Reparamos tu equipo con repuestos originales y garantía escrita
            </h2>
            <p className="text-sm sm:text-base text-dark-on-surface-variant text-pretty">
              Cambio de pantallas, baterías, pines de carga y reparación de placas de celulares y notebooks en el día.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
              <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-1">
                <Zap className="w-4 h-4 text-dark-secondary" />
                <span className="font-title font-semibold text-sm text-dark-on-surface">
                  Diagnóstico rápido
                </span>
                <span className="text-xs text-dark-on-surface-variant">Presupuesto en 15 min</span>
              </div>
              <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-1">
                <Cpu className="w-4 h-4 text-dark-secondary" />
                <span className="font-title font-semibold text-sm text-dark-on-surface">
                  Repuestos originales
                </span>
                <span className="text-xs text-dark-on-surface-variant">Módulos y baterías testeadas</span>
              </div>
              <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-1">
                <Verified className="w-4 h-4 text-dark-secondary" />
                <span className="font-title font-semibold text-sm text-dark-on-surface">
                  Garantía escrita
                </span>
                <span className="text-xs text-dark-on-surface-variant">90 días de cobertura</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('service')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-neon-violet text-on-neon-violet font-label text-sm font-semibold hover:bg-dark-secondary-container transition-colors"
              >
                <span>Ver laboratorio y TikToks</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`${RALO_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  'Hola RALO Digital, necesito consultar por servicio técnico'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-sm hover:border-electric-blue transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-electric-blue" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
