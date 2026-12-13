import { useEffect } from 'react';
import { ArrowRight, ShoppingBag, ShoppingCart, Trash2, X } from 'lucide-react';
import type { CartItem } from '../data/seedCatalog.ts';
import { formatARS, getCartTotals } from '../utils/ecommerce.ts';
import { ProductImage } from './ProductImage.tsx';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const { itemCount, subtotal } = getCartTotals(items);

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-dark-background/80 backdrop-blur-xs"
        aria-hidden="true"
      />
      <aside
        id="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="fixed top-0 right-0 z-50 h-screen w-full max-w-md bg-dark-surface-container-low border-l border-dark-outline-variant flex flex-col justify-between"
      >
        <header className="flex items-center justify-between p-4 border-b border-dark-outline-variant">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-electric-blue" />
            <h2 id="cart-drawer-title" className="font-headline text-lg font-bold text-dark-on-surface">
              Tu carrito (<span className="tabular-nums">{itemCount}</span>)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar carrito"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface hover:border-electric-blue"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
              <ShoppingCart className="w-10 h-10 text-dark-outline" />
              <p className="text-sm text-dark-on-surface-variant">Tu carrito está vacío.</p>
            </div>
          ) : (
            items.map((entry) => (
              <div
                key={entry.cartKey}
                className="flex items-center gap-3 p-3 rounded bg-dark-surface-container border border-dark-outline-variant"
              >
                <ProductImage
                  src={entry.image}
                  alt={entry.name}
                  compact
                  className="w-16 h-16 rounded-sm shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <span className="font-title font-semibold text-sm text-dark-on-surface truncate">
                    {entry.name}
                  </span>
                  <span className="text-xs text-dark-on-surface-variant tabular-nums">
                    {formatARS(entry.price)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.cartKey, -1)}
                    aria-label={entry.qty === 1 ? 'Quitar producto' : 'Restar unidad'}
                    className="w-7 h-7 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface hover:border-electric-blue flex items-center justify-center"
                  >
                    {entry.qty === 1 ? <Trash2 className="w-3.5 h-3.5 text-dark-outline" /> : '-'}
                  </button>
                  <span className="w-6 text-center font-label text-xs tabular-nums">
                    {entry.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(entry.cartKey, 1)}
                    aria-label="Sumar unidad"
                    className="w-7 h-7 rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface hover:border-electric-blue flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <footer className="p-4 border-t border-dark-outline-variant bg-dark-surface-container flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-dark-on-surface-variant">Subtotal</span>
            <span className="font-headline text-2xl font-bold text-dark-on-surface tabular-nums">
              {formatARS(subtotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onCheckout}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>Finalizar compra</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-center text-xs text-dark-outline">
            Checkout seguro conectado a Tiendanube
          </p>
        </footer>
      </aside>
    </>
  );
}
