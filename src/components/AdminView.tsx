import { useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CloudUpload,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  IMAGE_PRESETS,
  RALO_CONTACT,
  type OrderRecord,
  type OrderStatus,
  type Product,
  type ProductCategory,
  type ServiceRequestRecord,
  type ServiceStatus,
} from '../data/seedCatalog.ts';
import { ALLOWED_CATEGORIES, computeAdminKpis, formatARS } from '../utils/ecommerce.ts';
import type { AppView } from './Navbar.tsx';
import { ProductImage } from './ProductImage.tsx';

type AdminTab = 'resumen' | 'productos' | 'pedidos' | 'servicio' | 'configuracion';

interface AdminViewProps {
  products: Product[];
  orders: OrderRecord[];
  serviceRequests: ServiceRequestRecord[];
  currentUser: FirebaseUser | null;
  isAdmin: boolean;
  cloudSynced: boolean;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSeedCatalog: () => Promise<void>;
  onAddProduct: (input: {
    sku: string;
    name: string;
    category: ProductCategory;
    price: number;
    stockCount: number;
    published: boolean;
    image: string;
    description: string;
  }) => Promise<void>;
  onAdjustStock: (productId: string, delta: number) => Promise<void>;
  onTogglePublish: (productId: string) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onUpdateServiceStatus: (requestId: string, status: ServiceStatus) => Promise<void>;
  onNavigate: (view: AppView) => void;
}

export function AdminView({
  products,
  orders,
  serviceRequests,
  currentUser,
  isAdmin,
  cloudSynced,
  onGoogleSignIn,
  onSignOut,
  onSeedCatalog,
  onAddProduct,
  onAdjustStock,
  onTogglePublish,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateServiceStatus,
  onNavigate,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('productos');
  const [searchTerm, setSearchTerm] = useState('');
  const [prodImage, setProdImage] = useState(IMAGE_PRESETS[0].url);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Celulares');
  const [prodSku, setProdSku] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('10');
  const [prodDescription, setProdDescription] = useState('');
  const [prodPublish, setProdPublish] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [authMsg, setAuthMsg] = useState('');

  const nameInputRef = useRef<HTMLInputElement>(null);

  const kpis = computeAdminKpis(products);
  const filteredProducts = products.filter((p) => {
    const q = searchTerm.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const handleFocusNewForm = () => {
    setActiveTab('productos');
    setTimeout(() => {
      nameInputRef.current?.focus();
    }, 50);
  };

  const resetForm = () => {
    setProdName('');
    setProdSku('');
    setProdPrice('');
    setProdStock('10');
    setProdDescription('');
    setProdPublish(true);
    setProdImage(IMAGE_PRESETS[0].url);
    setFeedback('');
  };

  const handleSubmitProduct = async (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(prodPrice);
    if (!prodName.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFeedback('Ingresá un nombre válido y un precio mayor a 0.');
      return;
    }

    setSaving(true);
    setFeedback('');
    try {
      await onAddProduct({
        sku: prodSku,
        name: prodName,
        category: prodCategory,
        price: numericPrice,
        stockCount: Math.max(0, Math.floor(Number(prodStock) || 0)),
        published: prodPublish,
        image: prodImage,
        description: prodDescription,
      });
      setProdName('');
      setProdSku('');
      setProdPrice('');
      setProdDescription('');
      setFeedback(
        isAdmin
          ? 'Producto guardado en Firestore y publicado en la tienda.'
          : 'Producto agregado a la sesión local (conectá Google Admin para persistir en la nube).'
      );
    } catch {
      setFeedback('No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  const handleAuthClick = async () => {
    setAuthMsg('');
    try {
      await onGoogleSignIn();
    } catch {
      setAuthMsg('No se pudo completar el inicio de sesión con Google.');
    }
  };

  return (
    <div className="min-h-screen flex bg-dark-background text-dark-on-surface">
      {/* Sidebar */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col justify-between bg-dark-surface-container-low border-r border-dark-outline-variant p-4">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => onNavigate('storefront')}
            className="px-2 py-2 flex items-center gap-3 text-left"
          >
            <img src={RALO_CONTACT.logoSrc} alt="RALO Digital Admin" className="h-8 w-auto object-contain" />
          </button>

          <nav className="flex flex-col gap-1" aria-label="Navegación administrativa">
            {[
              { id: 'resumen' as AdminTab, label: 'Resumen', icon: LayoutDashboard },
              { id: 'productos' as AdminTab, label: 'Productos y Stock', icon: Package },
              { id: 'pedidos' as AdminTab, label: 'Pedidos Tiendanube', icon: ShoppingBag },
              { id: 'servicio' as AdminTab, label: 'Servicio Técnico', icon: Wrench },
              { id: 'configuracion' as AdminTab, label: 'Configuración', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded font-label text-xs transition-colors ${
                    active
                      ? 'bg-electric-blue text-on-electric-blue font-semibold'
                      : 'text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-dark-on-surface'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onNavigate('storefront')}
              className="mt-2 flex items-center gap-3 px-3 py-2.5 rounded font-label text-xs text-dark-primary hover:bg-dark-surface-container transition-colors"
            >
              <Store className="w-4 h-4" />
              <span>Ver tienda online</span>
            </button>
          </nav>
        </div>

        <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-neon-violet text-on-neon-violet flex items-center justify-center font-headline text-xs font-bold shrink-0">
            RA
          </div>
          <div className="min-w-0">
            <p className="font-title font-semibold text-xs text-dark-on-surface truncate">RALO Admin</p>
            <p className="text-xs text-dark-outline truncate">Alejandro Roca, Cba</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-dark-surface-container-low/95 backdrop-blur border-b border-dark-outline-variant px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('storefront')}
              className="lg:hidden px-3 py-1.5 rounded border border-dark-outline-variant text-xs font-label text-dark-on-surface-variant"
            >
              Tienda
            </button>
            <h1 className="font-headline text-lg sm:text-xl font-bold text-dark-on-surface">
              Gestión de Catálogo y Tienda
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline font-label text-xs text-on-success-container bg-success-container px-2.5 py-1 rounded">
                  {isAdmin ? 'Admin conectado' : currentUser.email}
                </span>
                <button
                  type="button"
                  onClick={() => onSignOut()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-dark-outline-variant bg-dark-surface-container font-label text-xs text-dark-on-surface-variant hover:border-electric-blue"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAuthClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-dark-outline-variant bg-dark-surface-container font-label text-xs text-dark-primary hover:border-electric-blue"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Conectar Google Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleFocusNewForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-xs font-semibold hover:bg-dark-primary-container transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo producto</span>
            </button>
          </div>
        </header>

        {/* Mobile Tab Bar */}
        <div className="lg:hidden flex gap-2 overflow-x-auto px-4 py-3 border-b border-dark-outline-variant bg-dark-surface-container-low">
          {[
            { id: 'resumen' as AdminTab, label: 'Resumen' },
            { id: 'productos' as AdminTab, label: 'Productos' },
            { id: 'pedidos' as AdminTab, label: 'Pedidos' },
            { id: 'servicio' as AdminTab, label: 'Laboratorio' },
            { id: 'configuracion' as AdminTab, label: 'Configuración' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded font-label text-xs whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-electric-blue text-on-electric-blue'
                  : 'bg-dark-surface-container text-dark-on-surface-variant'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-4 lg:p-8 flex flex-col gap-6 max-w-6xl w-full mx-auto">
          {authMsg && (
            <p className="text-xs text-on-error-container bg-error-container/30 border border-error-container rounded px-4 py-2">
              {authMsg}
            </p>
          )}

          {isAdmin && !cloudSynced && (
            <div className="rounded-md bg-dark-surface-container-low border border-electric-blue p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-dark-on-surface">
                Tu base de datos Firestore aún no tiene el catálogo inicial cargado.
              </div>
              <button
                type="button"
                onClick={() => onSeedCatalog()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-xs font-semibold hover:bg-dark-primary-container"
              >
                <CloudUpload className="w-4 h-4" />
                <span>Sincronizar catálogo inicial (9 productos)</span>
              </button>
            </div>
          )}

          {!isAdmin && (
            <div className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-dark-on-surface-variant">
                Modo vista previa local: iniciá sesión con tu cuenta autorizada de Google para sincronizar cambios, pedidos y turnos en Firestore.
              </p>
              {!currentUser && (
                <button
                  type="button"
                  onClick={handleAuthClick}
                  className="px-3.5 py-2 rounded border border-electric-blue text-electric-blue font-label text-xs font-semibold hover:bg-electric-blue hover:text-on-electric-blue transition-colors"
                >
                  Iniciar sesión Google
                </button>
              )}
            </div>
          )}

          {/* KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-col gap-1">
              <span className="font-label text-xs text-dark-outline">Productos publicados</span>
              <span className="font-headline text-3xl font-bold text-dark-on-surface tabular-nums">
                {kpis.publishedCount}
              </span>
            </div>
            <div className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-col gap-1">
              <span className="font-label text-xs text-dark-outline">Unidades en stock</span>
              <span className="font-headline text-3xl font-bold text-dark-primary tabular-nums">
                {kpis.totalUnits}
              </span>
            </div>
            <div className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-col gap-1">
              <span className="font-label text-xs text-dark-outline">Stock bajo (&lt; 5 u.)</span>
              <span className="font-headline text-3xl font-bold text-dark-secondary tabular-nums">
                {kpis.lowStockCount}
              </span>
            </div>
          </section>

          {activeTab === 'resumen' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-3">
                <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                  Pedidos recientes
                </h2>
                <p className="text-sm text-dark-on-surface-variant">
                  Tenés <strong className="tabular-nums">{orders.length}</strong> pedidos registrados en Tiendanube.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('pedidos')}
                  className="self-start px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-xs font-semibold"
                >
                  Gestionar pedidos
                </button>
              </div>
              <div className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-3">
                <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                  Solicitudes de laboratorio
                </h2>
                <p className="text-sm text-dark-on-surface-variant">
                  Hay <strong className="tabular-nums">{serviceRequests.length}</strong> consultas técnicas activas.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('servicio')}
                  className="self-start px-4 py-2 rounded bg-neon-violet text-on-neon-violet font-label text-xs font-semibold"
                >
                  Ver turnos técnicos
                </button>
              </div>
            </section>
          )}

          {activeTab === 'productos' && (
            <>
              {/* Add Product Form */}
              <section
                id="nuevo-producto"
                className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-dark-outline-variant">
                  <div>
                    <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                      Cargar nuevo producto
                    </h2>
                    <p className="text-sm text-dark-on-surface-variant">
                      Completá los datos del artículo para publicarlo en la tienda y sincronizarlo.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleSubmitProduct}
                  className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
                >
                  <div className="md:col-span-4 flex flex-col gap-3">
                    <div className="aspect-[4/3] rounded-md bg-dark-surface-container border border-dashed border-dark-outline-variant overflow-hidden">
                      <ProductImage
                        src={prodImage}
                        alt={prodName || 'Vista previa'}
                        category={prodCategory}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label
                      htmlFor="prod-img-select"
                      className="font-label text-xs text-dark-on-surface-variant"
                    >
                      Imagen de producto
                    </label>
                    <select
                      id="prod-img-select"
                      value={
                        IMAGE_PRESETS.some((p) => p.url === prodImage) ? prodImage : 'custom'
                      }
                      onChange={(e) => {
                        if (e.target.value !== 'custom') setProdImage(e.target.value);
                      }}
                      className="w-full px-3 py-2 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface focus:border-electric-blue focus:outline-none"
                    >
                      {IMAGE_PRESETS.map((preset) => (
                        <option key={preset.label} value={preset.url}>
                          {preset.label}
                        </option>
                      ))}
                      <option value="custom">URL personalizada</option>
                    </select>
                    <input
                      type="url"
                      value={prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      placeholder="https://..."
                      aria-label="URL de imagen del producto"
                      className="w-full px-3 py-2 rounded bg-dark-surface-container border border-dark-outline-variant text-xs text-dark-on-surface focus:border-electric-blue focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label htmlFor="prod-name" className="font-label text-xs text-dark-on-surface-variant">
                        Nombre del producto
                      </label>
                      <input
                        ref={nameInputRef}
                        id="prod-name"
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="Ej. iPhone 16 Pro 256GB Titanio Desierto"
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="prod-category" className="font-label text-xs text-dark-on-surface-variant">
                        Categoría
                      </label>
                      <select
                        id="prod-category"
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface focus:border-electric-blue focus:outline-none"
                      >
                        {ALLOWED_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="prod-sku" className="font-label text-xs text-dark-on-surface-variant">
                        SKU / Código interno
                      </label>
                      <input
                        id="prod-sku"
                        type="text"
                        value={prodSku}
                        onChange={(e) => setProdSku(e.target.value)}
                        placeholder="RALO-IP16P"
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="prod-price" className="font-label text-xs text-dark-on-surface-variant">
                        Precio (ARS)
                      </label>
                      <input
                        id="prod-price"
                        type="number"
                        min={1}
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="1699900"
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline tabular-nums focus:border-electric-blue focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="prod-stock" className="font-label text-xs text-dark-on-surface-variant">
                        Stock inicial (unidades)
                      </label>
                      <input
                        id="prod-stock"
                        type="number"
                        min={0}
                        required
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface tabular-nums focus:border-electric-blue focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label htmlFor="prod-desc" className="font-label text-xs text-dark-on-surface-variant">
                        Descripción y garantía
                      </label>
                      <textarea
                        id="prod-desc"
                        rows={2}
                        value={prodDescription}
                        onChange={(e) => setProdDescription(e.target.value)}
                        placeholder="Equipo sellado en caja, liberado con 12 meses de garantía oficial RALO."
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-1">
                      <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-dark-on-surface">
                        <input
                          type="checkbox"
                          checked={prodPublish}
                          onChange={(e) => setProdPublish(e.target.checked)}
                          className="w-4 h-4 accent-electric-blue"
                        />
                        <span>Publicar inmediatamente en la tienda</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-4 py-2 rounded border border-dark-outline-variant text-dark-on-surface-variant font-label text-xs hover:text-dark-on-surface"
                        >
                          Limpiar
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="px-5 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-xs font-semibold hover:bg-dark-primary-container transition-colors disabled:opacity-50"
                        >
                          {saving ? 'Guardando...' : 'Guardar y publicar'}
                        </button>
                      </div>
                    </div>

                    {feedback && (
                      <p className="sm:col-span-2 text-xs text-on-success-container">{feedback}</p>
                    )}
                  </div>
                </form>
              </section>

              {/* Inventory Table */}
              <section className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden">
                <div className="p-4 border-b border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                    Inventario publicado
                  </h2>
                  <div className="relative w-full sm:w-72">
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar por nombre o SKU..."
                      aria-label="Buscar en inventario"
                      className="w-full pl-9 pr-3 py-2 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                    />
                    <Search className="w-4 h-4 text-dark-outline absolute left-3 top-2.5" />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-dark-outline-variant bg-dark-surface-container text-dark-outline font-label text-xs">
                        <th className="py-3 px-4">Producto</th>
                        <th className="py-3 px-4">Categoría</th>
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Precio</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4">Estado</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-outline-variant text-sm">
                      {filteredProducts.map((p) => {
                        const low = p.stockCount < 5;
                        return (
                          <tr key={p.id} className="hover:bg-dark-surface-container/60">
                            <td className="py-3 px-4 min-w-[240px]">
                              <div className="flex items-center gap-3">
                                <ProductImage
                                  src={p.image}
                                  alt={p.name}
                                  category={p.category}
                                  compact
                                  className="w-10 h-10 rounded-sm shrink-0"
                                />
                                <span className="font-title font-semibold text-dark-on-surface">
                                  {p.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-dark-on-surface-variant whitespace-nowrap">
                              {p.category}
                            </td>
                            <td className="py-3 px-4 font-label text-xs text-dark-outline whitespace-nowrap">
                              {p.sku}
                            </td>
                            <td className="py-3 px-4 font-label text-xs text-dark-on-surface tabular-nums whitespace-nowrap">
                              {formatARS(p.price)}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <span
                                  className={`font-label text-xs tabular-nums ${
                                    low ? 'text-dark-secondary font-semibold' : 'text-dark-on-surface'
                                  }`}
                                >
                                  {p.stockCount} u.
                                </span>
                                {low && <AlertTriangle className="w-3.5 h-3.5 text-dark-secondary" />}
                                <button
                                  type="button"
                                  onClick={() => onAdjustStock(p.id, 1)}
                                  aria-label={`Sumar stock a ${p.name}`}
                                  className="w-6 h-6 rounded border border-dark-outline-variant bg-dark-surface-container text-xs hover:border-electric-blue"
                                >
                                  +
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onTogglePublish(p.id)}
                                className={`px-2.5 py-1 rounded font-label text-xs ${
                                  p.published
                                    ? 'bg-success-container text-on-success-container'
                                    : 'bg-dark-surface-container border border-dark-outline-variant text-dark-outline'
                                }`}
                              >
                                {p.published ? 'Publicado' : 'Oculto'}
                              </button>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onDeleteProduct(p.id)}
                                aria-label={`Eliminar ${p.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded border border-dark-outline-variant text-dark-outline hover:text-on-error-container hover:border-error-container"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'pedidos' && (
            <section className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden">
              <div className="p-4 border-b border-dark-outline-variant">
                <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                  Pedidos Tiendanube
                </h2>
              </div>
              {orders.length === 0 ? (
                <div className="p-8 text-center text-sm text-dark-on-surface-variant">
                  Aún no hay pedidos registrados. Realizá una compra desde el checkout para verla aquí.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-dark-outline-variant bg-dark-surface-container text-dark-outline font-label text-xs">
                        <th className="py-3 px-4">Pedido</th>
                        <th className="py-3 px-4">Cliente</th>
                        <th className="py-3 px-4">Entrega</th>
                        <th className="py-3 px-4">Total</th>
                        <th className="py-3 px-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-outline-variant text-sm">
                      {orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 px-4 font-label text-xs text-dark-primary">
                            #{ord.orderNumber}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col">
                              <span className="text-dark-on-surface">{ord.email}</span>
                              <span className="text-xs text-dark-outline">{ord.phone}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-dark-on-surface-variant">
                            {ord.shippingAddress}
                          </td>
                          <td className="py-3 px-4 font-label text-xs tabular-nums">
                            {formatARS(ord.total)}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(ord.id, e.target.value as OrderStatus)
                              }
                              aria-label={`Estado pedido ${ord.orderNumber}`}
                              className="px-2.5 py-1.5 rounded bg-dark-surface-container border border-dark-outline-variant text-xs text-dark-on-surface"
                            >
                              <option value="pending">Pendiente</option>
                              <option value="confirmed">Confirmado</option>
                              <option value="shipped">Enviado</option>
                              <option value="completed">Entregado</option>
                              <option value="cancelled">Cancelado</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === 'servicio' && (
            <section className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden">
              <div className="p-4 border-b border-dark-outline-variant">
                <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                  Solicitudes de Servicio Técnico
                </h2>
              </div>
              {serviceRequests.length === 0 ? (
                <div className="p-8 text-center text-sm text-dark-on-surface-variant">
                  Sin consultas técnicas registradas en esta vista todavía.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-dark-outline-variant bg-dark-surface-container text-dark-outline font-label text-xs">
                        <th className="py-3 px-4">Ticket</th>
                        <th className="py-3 px-4">Equipo</th>
                        <th className="py-3 px-4">Falla reportada</th>
                        <th className="py-3 px-4">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-outline-variant text-sm">
                      {serviceRequests.map((req) => (
                        <tr key={req.id}>
                          <td className="py-3 px-4 font-label text-xs text-dark-secondary">
                            #{req.ticketNumber}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-dark-on-surface">{req.model}</span>
                              <span className="text-xs text-dark-outline">
                                {req.deviceType} {req.contactPhone ? `· ${req.contactPhone}` : ''}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-dark-on-surface-variant">{req.issue}</td>
                          <td className="py-3 px-4">
                            <select
                              value={req.status}
                              onChange={(e) =>
                                onUpdateServiceStatus(req.id, e.target.value as ServiceStatus)
                              }
                              aria-label={`Estado ticket ${req.ticketNumber}`}
                              className="px-2.5 py-1.5 rounded bg-dark-surface-container border border-dark-outline-variant text-xs text-dark-on-surface"
                            >
                              <option value="new">Nuevo</option>
                              <option value="diagnosing">En diagnóstico</option>
                              <option value="ready">Listo para retirar</option>
                              <option value="completed">Entregado</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === 'configuracion' && (
            <section className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-4 max-w-2xl">
              <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                Datos de sucursal y tienda
              </h2>
              <dl className="divide-y divide-dark-outline-variant text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-dark-outline">Razón comercial</dt>
                  <dd className="text-dark-on-surface">{RALO_CONTACT.brand}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-dark-outline">Sucursal</dt>
                  <dd className="text-dark-on-surface">{RALO_CONTACT.address}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-dark-outline">WhatsApp Oficial</dt>
                  <dd className="text-dark-on-surface tabular-nums">{RALO_CONTACT.whatsappDisplay}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-dark-outline">Alias Transferencia (10% OFF)</dt>
                  <dd className="font-label text-dark-primary">{RALO_CONTACT.transferAlias}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-dark-outline">Cupón promocional activo</dt>
                  <dd className="font-label text-on-success-container">RALO10 (10% OFF)</dd>
                </div>
              </dl>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
