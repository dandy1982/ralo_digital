import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { AdminView } from './components/AdminView.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CatalogView } from './components/CatalogView.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import { Footer } from './components/Footer.tsx';
import { Navbar, type AppView } from './components/Navbar.tsx';
import { ProductDetailView } from './components/ProductDetailView.tsx';
import { ServiceTechView } from './components/ServiceTechView.tsx';
import { StorefrontView } from './components/StorefrontView.tsx';
import {
  INITIAL_CART,
  SEED_PRODUCTS,
  type CartItem,
  type OrderRecord,
  type OrderStatus,
  type Product,
  type ProductCategory,
  type ServiceRequestRecord,
  type ServiceStatus,
} from './data/seedCatalog.ts';
import {
  auth,
  checkIsAdminUser,
  createOrderInFirestore,
  createProductInFirestore,
  createServiceRequestInFirestore,
  deleteProductInFirestore,
  fetchAdminOrders,
  fetchAdminServiceRequests,
  fetchAllProductsAdmin,
  fetchPublicProducts,
  seedInitialProductsToFirestore,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
  updateOrderStatusInFirestore,
  updateProductInFirestore,
  updateServiceStatusInFirestore,
} from './firebase.ts';
import {
  addToCartItems,
  getCartTotals,
  sanitizeProductInput,
  updateCartItemQty,
} from './utils/ecommerce.ts';

const CART_STORAGE_KEY = 'ralo_digital_cart_v1';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [catalogCategory, setCatalogCategory] = useState<'Todos' | ProductCategory>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [selectedProductId, setSelectedProductId] = useState<string>('iphone-15-pro');
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_CART;
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequestRecord[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    let active = true;
    testFirestoreConnection().then(async (ok) => {
      if (!ok || !active) return;
      const remoteProducts = await fetchPublicProducts();
      if (active && remoteProducts.length > 0) {
        setProducts(remoteProducts);
        setCloudSynced(true);
      }
    });

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setCurrentUser(user);
      const adminFlag = await checkIsAdminUser(user);
      if (!active) return;
      setIsAdmin(adminFlag);

      if (adminFlag) {
        try {
          const [allProds, adminOrders, adminRequests] = await Promise.all([
            fetchAllProductsAdmin(),
            fetchAdminOrders(),
            fetchAdminServiceRequests(),
          ]);
          if (!active) return;
          if (allProds.length > 0) {
            setProducts(allProds);
            setCloudSynced(true);
          } else {
            setCloudSynced(false);
          }
          setOrders(adminOrders);
          setServiceRequests(adminRequests);
        } catch (err) {
          console.error('Error cargando panel admin:', err);
        }
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const navigateTo = (view: AppView, category?: 'Todos' | ProductCategory) => {
    if (category) {
      setCatalogCategory(category);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setActiveView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    if (activeView !== 'catalog') {
      setCatalogCategory('Todos');
      setActiveView('catalog');
    }
  };

  const handleAddSimpleToCart = (product: Product) => {
    setCart((prev) =>
      addToCartItems(
        prev,
        {
          cartKey: product.id,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
        },
        1
      )
    );
    setCartOpen(true);
  };

  const handleAddConfiguredToCart = (params: {
    product: Product;
    variantLabel: string;
    unitPrice: number;
    qty: number;
  }) => {
    const cartKey = params.variantLabel
      ? `${params.product.id}::${params.variantLabel}`
      : params.product.id;
    const displayName = params.variantLabel
      ? `${params.product.name} (${params.variantLabel})`
      : params.product.name;

    setCart((prev) =>
      addToCartItems(
        prev,
        {
          cartKey,
          productId: params.product.id,
          name: displayName,
          price: params.unitPrice,
          image: params.product.image,
          variantLabel: params.variantLabel,
        },
        params.qty
      )
    );
    setCartOpen(true);
  };

  const handleUpdateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) => updateCartItemQty(prev, cartKey, delta));
  };

  const handlePlaceOrder = async (
    orderInput: Omit<OrderRecord, 'id' | 'createdAtIso'>
  ): Promise<OrderRecord> => {
    let id = `local-${Date.now()}`;
    try {
      id = await createOrderInFirestore(orderInput);
    } catch (err) {
      console.warn('Pedido guardado localmente (sin conexión remota):', err);
    }

    const savedOrder: OrderRecord = {
      ...orderInput,
      id,
      userId: currentUser?.uid ?? null,
      createdAtIso: new Date().toISOString(),
    };
    setOrders((prev) => [savedOrder, ...prev]);
    setCart([]);
    return savedOrder;
  };

  const handleCreateServiceRequest = async (
    reqInput: Omit<ServiceRequestRecord, 'id' | 'createdAtIso'>
  ): Promise<ServiceRequestRecord> => {
    let id = `local-srv-${Date.now()}`;
    try {
      id = await createServiceRequestInFirestore(reqInput);
    } catch (err) {
      console.warn('Consulta técnica guardada localmente:', err);
    }

    const savedRequest: ServiceRequestRecord = {
      ...reqInput,
      id,
      userId: currentUser?.uid ?? null,
      createdAtIso: new Date().toISOString(),
    };
    setServiceRequests((prev) => [savedRequest, ...prev]);
    return savedRequest;
  };

  const handleSeedCatalog = async () => {
    const seeded = await seedInitialProductsToFirestore();
    setProducts(seeded);
    setCloudSynced(true);
  };

  const handleAddProduct = async (input: {
    sku: string;
    name: string;
    category: ProductCategory;
    price: number;
    stockCount: number;
    published: boolean;
    image: string;
    description: string;
  }) => {
    if (isAdmin) {
      const created = await createProductInFirestore(input);
      setProducts((prev) => [created, ...prev]);
      return;
    }
    const clean = sanitizeProductInput(input);
    setProducts((prev) => [
      {
        ...clean,
        id: `local-${Date.now()}`,
        featured: true,
      },
      ...prev,
    ]);
  };

  const handleAdjustStock = async (productId: string, delta: number) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const updated: Product = {
      ...target,
      stockCount: Math.max(0, target.stockCount + delta),
    };
    setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
    if (isAdmin && cloudSynced) {
      await updateProductInFirestore(updated);
    }
  };

  const handleTogglePublish = async (productId: string) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;
    const updated: Product = { ...target, published: !target.published };
    setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
    if (isAdmin && cloudSynced) {
      await updateProductInFirestore(updated);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (isAdmin && cloudSynced) {
      await deleteProductInFirestore(productId);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    if (isAdmin && !orderId.startsWith('local-')) {
      await updateOrderStatusInFirestore(orderId, status);
    }
  };

  const handleUpdateServiceStatus = async (requestId: string, status: ServiceStatus) => {
    setServiceRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );
    if (isAdmin && !requestId.startsWith('local-')) {
      await updateServiceStatusInFirestore(requestId, status);
    }
  };

  const { itemCount } = getCartTotals(cart);
  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ?? products[0] ?? SEED_PRODUCTS[0];

  if (activeView === 'checkout') {
    return (
      <CheckoutView
        items={cart}
        onNavigate={(view) => navigateTo(view)}
        onPlaceOrder={handlePlaceOrder}
      />
    );
  }

  if (activeView === 'admin') {
    return (
      <AdminView
        products={products}
        orders={orders}
        serviceRequests={serviceRequests}
        currentUser={currentUser}
        isAdmin={isAdmin}
        cloudSynced={cloudSynced}
        onGoogleSignIn={async () => {
          await signInWithGoogle();
        }}
        onSignOut={signOutUser}
        onSeedCatalog={handleSeedCatalog}
        onAddProduct={handleAddProduct}
        onAdjustStock={handleAdjustStock}
        onTogglePublish={handleTogglePublish}
        onDeleteProduct={handleDeleteProduct}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onUpdateServiceStatus={handleUpdateServiceStatus}
        onNavigate={(view) => navigateTo(view)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-dark-background text-dark-on-surface">
      <Navbar
        activeView={activeView}
        cartCount={itemCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onNavigate={navigateTo}
        onOpenCart={() => setCartOpen(true)}
      />

      {activeView === 'storefront' && (
        <StorefrontView
          products={products}
          searchQuery={searchQuery}
          onResetSearch={() => setSearchQuery('')}
          onNavigate={navigateTo}
          onOpenProduct={handleOpenProduct}
          onAddToCart={handleAddSimpleToCart}
        />
      )}

      {activeView === 'catalog' && (
        <CatalogView
          products={products}
          activeCategory={catalogCategory}
          searchQuery={searchQuery}
          onCategoryChange={setCatalogCategory}
          onResetAllFilters={() => {
            setCatalogCategory('Todos');
            setSearchQuery('');
          }}
          onNavigate={(view) => navigateTo(view)}
          onOpenProduct={handleOpenProduct}
          onAddToCart={handleAddSimpleToCart}
        />
      )}

      {activeView === 'product' && (
        <ProductDetailView
          product={selectedProduct}
          allProducts={products}
          onNavigate={navigateTo}
          onOpenProduct={handleOpenProduct}
          onAddConfiguredToCart={handleAddConfiguredToCart}
        />
      )}

      {activeView === 'service' && (
        <ServiceTechView onCreateServiceRequest={handleCreateServiceRequest} />
      )}

      <Footer onNavigate={navigateTo} />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onCheckout={() => {
          setCartOpen(false);
          navigateTo('checkout');
        }}
      />
    </div>
  );
}
