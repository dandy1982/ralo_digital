import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CreditCard,
  MessageCircle,
  ShoppingCart,
  Store,
  Truck,
  Verified,
} from 'lucide-react';
import { RALO_CONTACT, type Product, type ProductCategory } from '../data/seedCatalog.ts';
import { formatARS, getStockBadgeLabel } from '../utils/ecommerce.ts';
import type { AppView } from './Navbar.tsx';
import { ProductImage } from './ProductImage.tsx';

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  onNavigate: (view: AppView, category?: 'Todos' | ProductCategory) => void;
  onOpenProduct: (product: Product) => void;
  onAddConfiguredToCart: (params: {
    product: Product;
    variantLabel: string;
    unitPrice: number;
    qty: number;
  }) => void;
}

export function ProductDetailView({
  product,
  allProducts,
  onNavigate,
  onOpenProduct,
  onAddConfiguredToCart,
}: ProductDetailViewProps) {
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] ?? '');
  const [selectedCapacityIndex, setSelectedCapacityIndex] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const nextGallery = product.gallery?.length ? product.gallery : [product.image];
    setActiveImage(nextGallery[0]);
    setSelectedColor(product.colors?.[0] ?? '');
    setSelectedCapacityIndex(0);
    setQty(1);
  }, [product]);

  const activeCapacity = product.capacities?.[selectedCapacityIndex];
  const unitPrice = activeCapacity ? activeCapacity.price : product.price;
  const stockInfo = getStockBadgeLabel(product);

  const specs = product.specs?.length
    ? product.specs
    : [
        { label: 'Categoría', value: product.category },
        { label: 'Código SKU', value: product.sku },
        { label: 'Garantía', value: 'Oficial RALO Digital · 12 meses' },
      ];

  const inBox = product.inBox?.length
    ? product.inBox
    : [
        product.name,
        'Factura electrónica y garantía oficial RALO Digital',
      ];

  const related = allProducts
    .filter((p) => p.published && p.id !== product.id)
    .slice(0, 3);

  const handleAdd = () => {
    const parts = [activeCapacity?.label, selectedColor].filter(Boolean);
    onAddConfiguredToCart({
      product,
      variantLabel: parts.join(' · '),
      unitPrice,
      qty,
    });
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8">
      <nav aria-label="Breadcrumb" className="text-sm text-dark-outline flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => onNavigate('storefront')}
          className="hover:text-electric-blue transition-colors"
        >
          Inicio
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => onNavigate('catalog', product.category)}
          className="hover:text-electric-blue transition-colors"
        >
          {product.category}
        </button>
        <span>/</span>
        <span className="text-dark-on-surface">{product.name}</span>
      </nav>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-12">
        {/* Gallery */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="rounded-lg bg-dark-surface-container border border-dark-outline-variant overflow-hidden aspect-square">
            <ProductImage
              src={activeImage}
              alt={product.name}
              category={product.category}
              className="w-full h-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.slice(0, 4).map((imgUrl, idx) => (
                <button
                  key={`${product.id}-thumb-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`rounded-md overflow-hidden bg-dark-surface-container aspect-square transition-colors ${
                    activeImage === imgUrl
                      ? 'border-2 border-electric-blue'
                      : 'border border-dark-outline-variant hover:border-electric-blue'
                  }`}
                >
                  <ProductImage
                    src={imgUrl}
                    alt={`${product.name} vista ${idx + 1}`}
                    category={product.category}
                    hideLabel
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Configuration */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded font-label text-xs font-medium ${
                  stockInfo.out
                    ? 'bg-error-container text-on-error-container'
                    : 'bg-success-container text-on-success-container'
                }`}
              >
                {stockInfo.label} ({product.stockCount} u.)
              </span>
              <span className="font-label text-xs text-dark-outline">SKU: {product.sku}</span>
            </div>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold text-dark-on-surface">
              {activeCapacity
                ? `${product.name.replace(/\b(128GB|256GB|512GB|1TB)\b/i, '').trim()} ${activeCapacity.label}`
                : product.name}
            </h1>
            <p className="text-base text-dark-on-surface-variant">
              {product.description || product.subtitle}
            </p>
          </div>

          <div className="p-4 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-headline text-3xl font-bold text-dark-on-surface tabular-nums">
                {formatARS(unitPrice)}
              </span>
              <span className="font-label text-xs text-on-success-container bg-success-container px-2.5 py-1 rounded tabular-nums">
                10% OFF transferencia: {formatARS(unitPrice * 0.9)}
              </span>
            </div>
            <p className="text-sm text-dark-on-surface-variant flex items-center gap-2 tabular-nums">
              <CreditCard className="w-4 h-4 text-electric-blue shrink-0" />
              <span>Hasta 6 cuotas sin interés de {formatARS(unitPrice / 6)} con tarjetas bancarias.</span>
            </p>
          </div>

          {product.colors && product.colors.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs text-dark-on-surface-variant">
                Color: <strong className="text-dark-on-surface">{selectedColor}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded border bg-dark-surface-container font-label text-xs transition-colors ${
                      selectedColor === color
                        ? 'border-electric-blue text-dark-on-surface'
                        : 'border-dark-outline-variant text-dark-on-surface-variant hover:border-electric-blue'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.capacities && product.capacities.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-xs text-dark-on-surface-variant">Capacidad</span>
              <div className="flex flex-wrap gap-2">
                {product.capacities.map((cap, idx) => (
                  <button
                    key={cap.label}
                    type="button"
                    onClick={() => setSelectedCapacityIndex(idx)}
                    className={`px-5 py-2.5 rounded border font-label text-sm font-semibold transition-colors ${
                      selectedCapacityIndex === idx
                        ? 'border-electric-blue bg-electric-blue text-on-electric-blue'
                        : 'border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-electric-blue'
                    }`}
                  >
                    {cap.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded border border-dark-outline-variant bg-dark-surface-container">
              <button
                type="button"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Restar cantidad"
                className="w-11 h-12 text-dark-on-surface hover:text-electric-blue font-label text-base"
              >
                -
              </button>
              <span className="w-10 text-center font-label text-sm tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((prev) => Math.min(Math.max(1, product.stockCount), prev + 1))}
                aria-label="Sumar cantidad"
                className="w-11 h-12 text-dark-on-surface hover:text-electric-blue font-label text-base"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={product.stockCount <= 0}
              onClick={handleAdd}
              className="flex-1 min-w-[200px] h-12 inline-flex items-center justify-center gap-2 px-6 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Agregar al carrito</span>
            </button>

            <a
              href={`${RALO_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                `Hola RALO Digital, quiero consultar disponibilidad de ${product.name}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 inline-flex items-center justify-center gap-2 px-4 rounded border border-neon-violet bg-dark-surface-container text-dark-secondary font-label text-sm hover:bg-dark-surface-container-high transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Consultar</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-dark-outline-variant">
            <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-2">
              <Truck className="w-4 h-4 text-electric-blue shrink-0 mt-0.5" />
              <span className="text-xs text-dark-on-surface-variant">Envío en el día / Andreani</span>
            </div>
            <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-2">
              <Store className="w-4 h-4 text-electric-blue shrink-0 mt-0.5" />
              <span className="text-xs text-dark-on-surface-variant">Retiro gratis en sucursal</span>
            </div>
            <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-2">
              <Verified className="w-4 h-4 text-dark-secondary shrink-0 mt-0.5" />
              <span className="text-xs text-dark-on-surface-variant">Garantía oficial 12 meses</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specs & In Box */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
        <div className="lg:col-span-7 rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-4">
          <h2 className="font-headline text-xl font-bold text-dark-on-surface">
            Especificaciones técnicas
          </h2>
          <dl className="divide-y divide-dark-outline-variant text-sm">
            {specs.map((spec) => (
              <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                <dt className="text-dark-outline">{spec.label}</dt>
                <dd className="text-dark-on-surface text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-5 rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-4">
          <h2 className="font-headline text-xl font-bold text-dark-on-surface">
            ¿Qué incluye la caja?
          </h2>
          <ul className="flex flex-col gap-2.5 text-sm text-dark-on-surface-variant">
            {inBox.map((line) => (
              <li key={line} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-electric-blue shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Related Products */}
      <section className="pb-12">
        <h2 className="font-headline text-xl font-bold text-dark-on-surface mb-4">
          Completá tu equipo
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {related.map((item) => (
            <article
              key={item.id}
              className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden flex flex-col justify-between hover:border-electric-blue transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenProduct(item)}
                className="aspect-[4/3] bg-dark-surface-container overflow-hidden w-full"
              >
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  category={item.category}
                  className="w-full h-full object-cover"
                />
              </button>
              <div className="p-4 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => onOpenProduct(item)}
                  className="text-left font-title font-bold text-base text-dark-on-surface hover:text-electric-blue"
                >
                  {item.name}
                </button>
                <p className="font-headline text-xl font-bold text-dark-on-surface tabular-nums">
                  {formatARS(item.price)}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onAddConfiguredToCart({
                      product: item,
                      variantLabel: '',
                      unitPrice: item.price,
                      qty: 1,
                    })
                  }
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container"
                >
                  <Check className="w-4 h-4" />
                  <span>Sumar al carrito</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
