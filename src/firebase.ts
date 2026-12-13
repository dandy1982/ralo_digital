import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  OrderRecord,
  OrderStatus,
  Product,
  ServiceRequestRecord,
  ServiceStatus,
} from './data/seedCatalog.ts';
import { SEED_PRODUCTS } from './data/seedCatalog.ts';
import { sanitizeProductInput } from './utils/ecommerce.ts';

const app = initializeApp(firebaseConfig);
export const db = getFirestoreWithDatabase(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

import { getFirestore } from 'firebase/firestore';

function getFirestoreWithDatabase(firebaseApp: ReturnType<typeof initializeApp>) {
  return getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);
}

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationType = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export const ADMIN_BOOTSTRAP_EMAIL = 'dandypau@gmail.com';

export async function signInWithGoogle(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  const userRef = doc(db, 'users', user.uid);
  const existing = await getDoc(userRef);

  if (!existing.exists()) {
    const role =
      user.email === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified ? 'admin' : 'customer';
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email ?? '',
      displayName: (user.displayName ?? '').slice(0, 120),
      role,
      createdAt: serverTimestamp(),
    });
  }
  return user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAdminUser(user: FirebaseUser | null): Promise<boolean> {
  if (!user) return false;
  if (user.email === ADMIN_BOOTSTRAP_EMAIL && user.emailVerified) return true;
  try {
    const snap = await getDoc(doc(db, 'users', user.uid));
    return snap.exists() && snap.data().role === 'admin';
  } catch {
    return false;
  }
}

export async function fetchPublicProducts(): Promise<Product[]> {
  try {
    const q = query(
      collection(db, 'products'),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return [];
    const seedById = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
    return snap.docs.map((d) => {
      const data = d.data();
      const seedMatch = seedById.get(d.id);
      return {
        ...seedMatch,
        id: d.id,
        sku: String(data.sku ?? ''),
        name: String(data.name ?? ''),
        subtitle: String(data.subtitle ?? ''),
        category: data.category,
        price: Number(data.price ?? 0),
        stockCount: Number(data.stockCount ?? 0),
        published: Boolean(data.published),
        image: String(data.image ?? ''),
        description: data.description ? String(data.description) : seedMatch?.description,
      } as Product;
    });
  } catch (error) {
    console.warn('No se pudieron leer productos remotos, usando catálogo inicial:', error);
    return [];
  }
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), limit(50));
    const snap = await getDocs(q);
    const seedById = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
    return snap.docs.map((d) => {
      const data = d.data();
      const seedMatch = seedById.get(d.id);
      return {
        ...seedMatch,
        id: d.id,
        sku: String(data.sku ?? ''),
        name: String(data.name ?? ''),
        subtitle: String(data.subtitle ?? ''),
        category: data.category,
        price: Number(data.price ?? 0),
        stockCount: Number(data.stockCount ?? 0),
        published: Boolean(data.published),
        image: String(data.image ?? ''),
        description: data.description ? String(data.description) : seedMatch?.description,
      } as Product;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function seedInitialProductsToFirestore(): Promise<Product[]> {
  try {
    const batch = writeBatch(db);
    for (const p of SEED_PRODUCTS) {
      const clean = sanitizeProductInput(p);
      batch.set(doc(db, 'products', p.id), {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return SEED_PRODUCTS;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function createProductInFirestore(input: {
  sku: string;
  name: string;
  subtitle?: string;
  category: string;
  price: number;
  stockCount: number;
  published: boolean;
  image: string;
  description?: string;
}): Promise<Product> {
  const clean = sanitizeProductInput(input);
  try {
    const ref = await addDoc(collection(db, 'products'), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...clean };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'products');
  }
}

export async function updateProductInFirestore(product: Product): Promise<void> {
  const clean = sanitizeProductInput(product);
  try {
    await updateDoc(doc(db, 'products', product.id), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `products/${product.id}`);
  }
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function createOrderInFirestore(
  order: Omit<OrderRecord, 'id' | 'createdAtIso'>
): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'orders'), {
      orderNumber: order.orderNumber.slice(0, 32),
      userId: auth.currentUser?.uid ?? null,
      email: order.email.trim().slice(0, 160),
      dni: order.dni.trim().slice(0, 30),
      phone: order.phone.trim().slice(0, 40),
      shippingMethod: order.shippingMethod,
      shippingAddress: order.shippingAddress.trim().slice(0, 300),
      paymentMethod: order.paymentMethod,
      couponCode: order.couponCode.trim().slice(0, 32),
      subtotal: Math.max(0, Math.round(order.subtotal)),
      discount: Math.max(0, Math.round(order.discount)),
      shippingCost: Math.max(0, Math.round(order.shippingCost)),
      total: Math.max(0, Math.round(order.total)),
      items: order.items.slice(0, 50).map((item) => ({
        cartKey: item.cartKey,
        productId: item.productId,
        name: item.name.slice(0, 120),
        price: Math.round(item.price),
        qty: item.qty,
      })),
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'orders');
  }
}

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAtTs = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
      return {
        id: d.id,
        orderNumber: String(data.orderNumber ?? ''),
        userId: data.userId ?? null,
        email: String(data.email ?? ''),
        dni: String(data.dni ?? ''),
        phone: String(data.phone ?? ''),
        shippingMethod: data.shippingMethod,
        shippingAddress: String(data.shippingAddress ?? ''),
        paymentMethod: data.paymentMethod,
        couponCode: String(data.couponCode ?? ''),
        subtotal: Number(data.subtotal ?? 0),
        discount: Number(data.discount ?? 0),
        shippingCost: Number(data.shippingCost ?? 0),
        total: Number(data.total ?? 0),
        items: Array.isArray(data.items) ? data.items : [],
        status: data.status as OrderStatus,
        createdAtIso: createdAtTs.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function createServiceRequestInFirestore(
  req: Omit<ServiceRequestRecord, 'id' | 'createdAtIso'>
): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'serviceRequests'), {
      ticketNumber: req.ticketNumber.slice(0, 32),
      userId: auth.currentUser?.uid ?? null,
      deviceType: req.deviceType,
      model: req.model.trim().slice(0, 120),
      issue: req.issue.trim().slice(0, 500),
      contactPhone: req.contactPhone.trim().slice(0, 40),
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'serviceRequests');
  }
}

export async function fetchAdminServiceRequests(): Promise<ServiceRequestRecord[]> {
  try {
    const q = query(
      collection(db, 'serviceRequests'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAtTs = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
      return {
        id: d.id,
        ticketNumber: String(data.ticketNumber ?? ''),
        userId: data.userId ?? null,
        deviceType: data.deviceType,
        model: String(data.model ?? ''),
        issue: String(data.issue ?? ''),
        contactPhone: String(data.contactPhone ?? ''),
        status: data.status as ServiceStatus,
        createdAtIso: createdAtTs.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'serviceRequests');
  }
}

export async function updateServiceStatusInFirestore(
  requestId: string,
  status: ServiceStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'serviceRequests', requestId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `serviceRequests/${requestId}`);
  }
}
