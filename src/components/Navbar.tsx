import { useState, type FormEvent } from 'react';
import {
  ChevronDown,
  Menu,
  Search,
  Settings,
  ShoppingCart,
  X,
} from 'lucide-react';
import { RALO_CONTACT, type ProductCategory } from '../data/seedCatalog.ts';

export type AppView =
  | 'storefront'
  | 'catalog'
  | 'product'
  | 'checkout'
  | 'service'
  | 'admin';

interface NavbarProps {
  activeView: AppView;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onNavigate: (view: AppView, category?: 'Todos' | ProductCategory) => void;
  onOpenCart: () => void;
}

export function Navbar({
  activeView,
  cartCount,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onOpenCart,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
    setMobileOpen(false);
  };

  const navTo = (view: AppView, category?: 'Todos' | ProductCategory) => {
    setMobileOpen(false);
    onNavigate(view, category);
  };

  return (
    <>
      <div className="bg-dark-surface-container-lowest border-b border-dark-outline-variant py-2 px-4 text-center">
        <p className="font-label text-xs text-dark-on-surface-variant tracking-wide">
          Envíos a todo el país · Retiro en sucursal · 6 cuotas sin interés
        </p>
      </div>

      <header className="sticky top-0 z-40 bg-dark-background/95 backdrop-blur border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navTo('storefront')}
            className="flex items-center gap-3 shrink-0 rounded focus-visible:outline-2 focus-visible:outline-electric-blue"
            aria-label="RALO Digital Inicio"
          >
            <img
              src={RALO_CONTACT.logoSrc}
              alt="RALO Digital — Tecnología y Servicio Técnico"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </button>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Categorías principales">
            <div className="relative group">
              <button
                type="button"
                onClick={() => navTo('catalog', 'Celulares')}
                className={`inline-flex items-center gap-1 px-3 py-2 rounded font-label text-sm transition-colors ${
                  activeView === 'catalog'
                    ? 'text-dark-on-surface hover:text-electric-blue'
                    : 'text-dark-on-surface hover:text-electric-blue hover:bg-dark-surface-container-low'
                }`}
              >
                <span>Celulares</span>
                <ChevronDown className="w-4 h-4 text-dark-outline" />
              </button>
              <div className="hidden group-hover:flex group-focus-within:flex flex-col absolute left-0 top-full pt-2 w-56 z-50">
                <div className="rounded-md bg-dark-surface-container-high border border-dark-outline-variant p-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => navTo('catalog', 'Celulares')}
                    className="text-left px-3 py-2 rounded text-sm text-dark-on-surface hover:bg-dark-surface-container-highest hover:text-electric-blue"
                  >
                    iPhone Sellados
                  </button>
                  <button
                    type="button"
                    onClick={() => navTo('catalog', 'Celulares')}
                    className="text-left px-3 py-2 rounded text-sm text-dark-on-surface hover:bg-dark-surface-container-highest hover:text-electric-blue"
                  >
                    Samsung Galaxy
                  </button>
                  <button
                    type="button"
                    onClick={() => navTo('catalog', 'Celulares')}
                    className="text-left px-3 py-2 rounded text-sm text-dark-on-surface hover:bg-dark-surface-container-highest hover:text-electric-blue"
                  >
                    Equipos Xiaomi
                  </button>
                </div>
              </div>
            </div>

            <div className="relative group">
              <button
                type="button"
                onClick={() => navTo('catalog', 'Fundas y Cargadores')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded font-label text-sm text-dark-on-surface hover:text-electric-blue hover:bg-dark-surface-container-low transition-colors"
              >
                <span>Accesorios</span>
                <ChevronDown className="w-4 h-4 text-dark-outline" />
              </button>
              <div className="hidden group-hover:flex group-focus-within:flex flex-col absolute left-0 top-full pt-2 w-56 z-50">
                <div className="rounded-md bg-dark-surface-container-high border border-dark-outline-variant p-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => navTo('catalog', 'Fundas y Cargadores')}
                    className="text-left px-3 py-2 rounded text-sm text-dark-on-surface hover:bg-dark-surface-container-highest hover:text-electric-blue"
                  >
                    Fundas MagSafe y Vidrios
                  </button>
                  <button
                    type="button"
                    onClick={() => navTo('catalog', 'Fundas y Cargadores')}
                    className="text-left px-3 py-2 rounded text-sm text-dark-on-surface hover:bg-dark-surface-container-highest hover:text-electric-blue"
                  >
                    Cargadores GaN & Power Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => navTo('catalog', 'Auriculares')}
                    className="text-left px-3 py-2 rounded text-sm text-dark-on-surface hover:bg-dark-surface-container-highest hover:text-electric-blue"
                  >
                    Auriculares Wireless
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navTo('catalog', 'Notebooks y Hubs')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded font-label text-sm text-dark-on-surface hover:text-electric-blue hover:bg-dark-surface-container-low transition-colors"
            >
              <span>Notebooks</span>
            </button>

            <button
              type="button"
              onClick={() => navTo('service')}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded font-label text-sm transition-colors ${
                activeView === 'service'
                  ? 'text-dark-secondary bg-dark-surface-container-low border border-neon-violet'
                  : 'text-dark-on-surface hover:text-dark-secondary hover:bg-dark-surface-container-low'
              }`}
            >
              <span>Servicio Técnico</span>
            </button>
          </nav>

          <div className="hidden md:block flex-1 max-w-md">
            <form onSubmit={handleSearch} role="search" className="relative flex items-center w-full">
              <input
                id="header-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Buscar productos"
                placeholder="Buscar celulares, fundas, cargadores..."
                className="w-full pl-4 pr-11 py-2 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:ring-1 focus:ring-electric-blue focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Buscar"
                className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-dark-on-surface-variant hover:text-electric-blue transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navTo('admin')}
              aria-label="Panel Administrador"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded border font-label text-xs transition-colors ${
                activeView === 'admin'
                  ? 'border-electric-blue bg-dark-surface-container text-electric-blue'
                  : 'border-dark-outline-variant bg-dark-surface-container text-dark-on-surface-variant hover:border-electric-blue hover:text-dark-on-surface'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Admin</span>
            </button>

            <button
              id="open-cart-btn"
              type="button"
              onClick={onOpenCart}
              aria-label="Abrir carrito de compras"
              className="relative inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-sm transition-colors hover:border-electric-blue hover:bg-dark-surface-container-high"
            >
              <ShoppingCart className="w-4 h-4 text-electric-blue" />
              <span className="hidden sm:inline">Carrito</span>
              <span
                id="cart-count-badge"
                className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-electric-blue text-on-electric-blue font-label text-xs tabular-nums font-semibold"
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-electric-blue"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-dark-outline-variant bg-dark-surface-container-low px-4 py-4 flex flex-col gap-3">
            <form onSubmit={handleSearch} className="relative flex items-center w-full md:hidden">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Buscar productos"
                placeholder="Buscar productos..."
                className="w-full pl-4 pr-11 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Buscar"
                className="absolute right-2 inline-flex items-center justify-center w-8 h-8 text-dark-on-surface-variant"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navTo('catalog', 'Todos')}
                className="px-3 py-2.5 rounded bg-dark-surface-container font-label text-sm text-left text-dark-on-surface"
              >
                Catálogo
              </button>
              <button
                type="button"
                onClick={() => navTo('catalog', 'Celulares')}
                className="px-3 py-2.5 rounded bg-dark-surface-container font-label text-sm text-left text-dark-on-surface"
              >
                Celulares
              </button>
              <button
                type="button"
                onClick={() => navTo('catalog', 'Fundas y Cargadores')}
                className="px-3 py-2.5 rounded bg-dark-surface-container font-label text-sm text-left text-dark-on-surface"
              >
                Accesorios
              </button>
              <button
                type="button"
                onClick={() => navTo('service')}
                className="px-3 py-2.5 rounded bg-dark-surface-container font-label text-sm text-left text-dark-secondary"
              >
                Servicio Técnico
              </button>
              <button
                type="button"
                onClick={() => navTo('admin')}
                className="col-span-2 px-3 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant font-label text-sm text-left text-dark-primary"
              >
                Panel Administrador
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
