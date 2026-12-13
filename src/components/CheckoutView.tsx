import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  ShoppingCart,
} from 'lucide-react';
import {
  RALO_CONTACT,
  type CartItem,
  type OrderRecord,
  type PaymentMethod,
  type ShippingMethod,
} from '../data/seedCatalog.ts';
import { calculateCheckoutTotals, formatARS } from '../utils/ecommerce.ts';
import type { AppView } from './Navbar.tsx';
import { ProductImage } from './ProductImage.tsx';

interface CheckoutViewProps {
  items: CartItem[];
  onNavigate: (view: AppView) => void;
  onPlaceOrder: (order: Omit<OrderRecord, 'id' | 'createdAtIso'>) => Promise<OrderRecord>;
}

export function CheckoutView({ items, onNavigate, onPlaceOrder }: CheckoutViewProps) {
  const [email, setEmail] = useState('');
  const [dni, setDni] = useState('');
  const [phone, setPhone] = useState('');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('moto');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [formError, setFormError] = useState('');

  const summary = calculateCheckoutTotals({
    items,
    shippingMethod,
    paymentMethod,
    couponCode: appliedCoupon,
  });

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon('');
      setCouponMsg('');
      return;
    }
    if (code === 'RALO10') {
      setAppliedCoupon('RALO10');
      setCouponMsg('Cupón RALO10 aplicado: 10% OFF en productos.');
    } else {
      setAppliedCoupon('');
      setCouponMsg('Código inválido. Probá con RALO10.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('Tu carrito está vacío. Agregá un producto antes de finalizar.');
      return;
    }

    if (!email.trim() || !dni.trim() || !phone.trim()) {
      setFormError('Completá email, DNI/CUIT y teléfono para generar el pedido.');
      return;
    }

    if (shippingMethod !== 'sucursal' && !address.trim()) {
      setFormError('Ingresá la dirección de entrega para el envío seleccionado.');
      return;
    }

    setSubmitting(true);
    try {
      const orderNumber = `RALO-${Math.floor(1000 + Math.random() * 9000)}`;
      const shippingAddress =
        shippingMethod === 'sucursal'
          ? RALO_CONTACT.address
          : `${address.trim()}${postalCode.trim() ? ` (CP ${postalCode.trim()})` : ''}`;

      const record = await onPlaceOrder({
        orderNumber,
        userId: null,
        email: email.trim(),
        dni: dni.trim(),
        phone: phone.trim(),
        shippingMethod,
        shippingAddress,
        paymentMethod,
        couponCode: appliedCoupon,
        subtotal: summary.subtotal,
        discount: summary.totalDiscount,
        shippingCost: summary.shippingCost,
        total: summary.total,
        items,
        status: 'pending',
      });
      setConfirmedOrder(record);
    } catch {
      setFormError('No pudimos confirmar el pedido. Intentá nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentStep = confirmedOrder ? 3 : paymentMethod ? 2 : 1;

  return (
    <div className="min-h-screen flex flex-col bg-dark-background">
      <header className="border-b border-dark-outline-variant bg-dark-surface-container-low">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-2 text-sm text-dark-on-surface-variant hover:text-electric-blue transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la tienda</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('storefront')}
            aria-label="RALO Digital"
          >
            <img src={RALO_CONTACT.logoSrc} alt="RALO Digital" className="h-9 w-auto object-contain" />
          </button>

          <span className="inline-flex items-center gap-1.5 font-label text-xs text-dark-primary">
            <Lock className="w-4 h-4 text-electric-blue" />
            <span>Checkout Tiendanube</span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-8">
        <div className="flex flex-wrap items-center gap-3 pb-6 mb-6 border-b border-dark-outline-variant font-label text-xs">
          <span className={currentStep >= 1 ? 'text-electric-blue font-semibold' : 'text-dark-outline'}>
            1. Datos y envío
          </span>
          <span className="text-dark-outline">/</span>
          <span className={currentStep >= 2 ? 'text-electric-blue font-semibold' : 'text-dark-outline'}>
            2. Pago
          </span>
          <span className="text-dark-outline">/</span>
          <span className={currentStep === 3 ? 'text-on-success-container font-semibold' : 'text-dark-outline'}>
            3. Confirmación
          </span>
        </div>

        {confirmedOrder ? (
          <div className="rounded-md bg-success-container border border-on-success-container/30 p-6 sm:p-8 flex flex-col gap-4 max-w-2xl mx-auto">
            <div className="flex items-center gap-2.5 text-on-success-container">
              <CheckCircle2 className="w-6 h-6" />
              <h1 className="font-headline text-2xl font-bold">
                Pedido #{confirmedOrder.orderNumber} confirmado
              </h1>
            </div>
            <p className="text-sm text-on-success-container/90">
              Registramos tu compra en Tiendanube RALO Digital por un total de{' '}
              <strong className="tabular-nums">{formatARS(confirmedOrder.total)}</strong> y te
              enviamos el detalle a <strong>{confirmedOrder.email}</strong>.
            </p>
            <div className="p-4 rounded bg-dark-background/40 border border-on-success-container/20 text-xs text-dark-on-surface flex flex-col gap-1">
              <span>Entrega: {confirmedOrder.shippingAddress}</span>
              <span>Teléfono: {confirmedOrder.phone}</span>
              {confirmedOrder.paymentMethod === 'transfer' && (
                <span>
                  Recordá enviar el comprobante al alias <strong>{RALO_CONTACT.transferAlias}</strong>.
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('storefront')}
                className="px-5 py-2.5 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container transition-colors"
              >
                Seguir comprando
              </button>
              <a
                href={`${RALO_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  `Hola RALO Digital, realicé el pedido #${confirmedOrder.orderNumber} por ${formatARS(
                    confirmedOrder.total
                  )}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-label text-sm hover:border-electric-blue"
              >
                <MessageCircle className="w-4 h-4 text-electric-blue" />
                <span>Enviar comprobante por WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* 1. Datos de contacto */}
              <section className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-4">
                <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                  1. Datos de contacto
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="chk-email" className="font-label text-xs text-dark-on-surface-variant">
                      Email para recibir factura y seguimiento
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="cliente@ejemplo.com"
                      className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="chk-dni" className="font-label text-xs text-dark-on-surface-variant">
                      DNI / CUIT
                    </label>
                    <input
                      id="chk-dni"
                      type="text"
                      required
                      value={dni}
                      onChange={(e) => setDni(e.target.value)}
                      placeholder="38.450.120"
                      className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="chk-phone" className="font-label text-xs text-dark-on-surface-variant">
                      Teléfono / WhatsApp
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+54 9 358 ..."
                      className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* 2. Método de entrega */}
              <section className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-4">
                <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                  2. Método de entrega
                </h2>

                <div className="flex flex-col gap-3">
                  {[
                    {
                      id: 'moto' as ShippingMethod,
                      title: 'Moto Express (24hs)',
                      desc: 'Entrega prioritaria en domicilio',
                      priceLabel: '$4.500',
                    },
                    {
                      id: 'andreani' as ShippingMethod,
                      title: 'Andreani a domicilio',
                      desc: 'Todo el país · 3 a 5 días hábiles',
                      priceLabel: '$6.900',
                    },
                    {
                      id: 'sucursal' as ShippingMethod,
                      title: 'Retiro en sucursal RALO Digital',
                      desc: `${RALO_CONTACT.address} · Listo en 2 hs`,
                      priceLabel: 'Gratis',
                    },
                  ].map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between p-4 rounded bg-dark-surface-container border cursor-pointer transition-colors ${
                        shippingMethod === opt.id
                          ? 'border-electric-blue'
                          : 'border-dark-outline-variant hover:border-electric-blue/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping"
                          value={opt.id}
                          checked={shippingMethod === opt.id}
                          onChange={() => setShippingMethod(opt.id)}
                          className="accent-electric-blue"
                        />
                        <div className="flex flex-col">
                          <span className="font-title font-semibold text-sm text-dark-on-surface">
                            {opt.title}
                          </span>
                          <span className="text-xs text-dark-on-surface-variant">{opt.desc}</span>
                        </div>
                      </div>
                      <span
                        className={`font-label text-xs font-semibold tabular-nums ${
                          opt.priceLabel === 'Gratis' ? 'text-on-success-container' : 'text-dark-on-surface'
                        }`}
                      >
                        {opt.priceLabel}
                      </span>
                    </label>
                  ))}
                </div>

                {shippingMethod !== 'sucursal' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="sm:col-span-2 flex flex-col gap-1.5">
                      <label htmlFor="chk-address" className="font-label text-xs text-dark-on-surface-variant">
                        Calle, altura y piso/depto
                      </label>
                      <input
                        id="chk-address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Blvd. Roca 240, Piso 2"
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="chk-cp" className="font-label text-xs text-dark-on-surface-variant">
                        Código postal
                      </label>
                      <input
                        id="chk-cp"
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="2686"
                        className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* 3. Medio de pago */}
              <section className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-4">
                <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                  3. Medio de pago
                </h2>

                <div className="flex flex-col gap-3">
                  <label
                    className={`flex items-center justify-between p-4 rounded bg-dark-surface-container border cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-electric-blue'
                        : 'border-dark-outline-variant hover:border-electric-blue/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                        className="accent-electric-blue"
                      />
                      <div className="flex flex-col">
                        <span className="font-title font-semibold text-sm text-dark-on-surface">
                          Tarjeta de crédito o débito
                        </span>
                        <span className="text-xs text-dark-on-surface-variant">
                          Hasta 6 cuotas sin interés (Visa, Mastercard, Amex)
                        </span>
                      </div>
                    </div>
                    <span className="font-label text-xs text-dark-primary">6 cuotas s/i</span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 rounded bg-dark-surface-container border cursor-pointer ${
                      paymentMethod === 'transfer'
                        ? 'border-electric-blue'
                        : 'border-dark-outline-variant hover:border-electric-blue/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'transfer'}
                        onChange={() => setPaymentMethod('transfer')}
                        className="accent-electric-blue"
                      />
                      <div className="flex flex-col">
                        <span className="font-title font-semibold text-sm text-dark-on-surface">
                          Transferencia bancaria
                        </span>
                        <span className="text-xs text-dark-on-surface-variant">
                          Alias: {RALO_CONTACT.transferAlias}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container font-label text-xs font-semibold">
                      10% OFF extra
                    </span>
                  </label>

                  <label
                    className={`flex items-center justify-between p-4 rounded bg-dark-surface-container border cursor-pointer ${
                      paymentMethod === 'mercadopago'
                        ? 'border-electric-blue'
                        : 'border-dark-outline-variant hover:border-electric-blue/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'mercadopago'}
                        onChange={() => setPaymentMethod('mercadopago')}
                        className="accent-electric-blue"
                      />
                      <div className="flex flex-col">
                        <span className="font-title font-semibold text-sm text-dark-on-surface">
                          Mercado Pago / QR MODO
                        </span>
                        <span className="text-xs text-dark-on-surface-variant">
                          Dinero en cuenta o QR instantáneo
                        </span>
                      </div>
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Sticky Order Summary */}
            <aside className="lg:col-span-5 rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-5 lg:sticky lg:top-8">
              <h2 className="font-headline text-lg font-bold text-dark-on-surface">
                Resumen de compra
              </h2>

              <div className="flex flex-col gap-3">
                {items.length === 0 ? (
                  <div className="py-6 text-center text-sm text-dark-on-surface-variant flex flex-col items-center gap-2">
                    <ShoppingCart className="w-8 h-8 text-dark-outline" />
                    <span>Tu carrito está vacío.</span>
                  </div>
                ) : (
                  items.map((item) => (
                    <div key={item.cartKey} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          compact
                          className="w-12 h-12 rounded-sm shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium text-dark-on-surface truncate">
                            {item.name}
                          </span>
                          <span className="text-xs text-dark-outline tabular-nums">
                            Cantidad: {item.qty}
                          </span>
                        </div>
                      </div>
                      <span className="font-label text-xs text-dark-on-surface tabular-nums shrink-0">
                        {formatARS(item.price * item.qty)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t border-dark-outline-variant">
                <input
                  id="coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Código de cupón (ej. RALO10)"
                  className="flex-1 px-3 py-2 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded border border-dark-outline-variant bg-dark-surface-container font-label text-xs text-dark-on-surface hover:border-electric-blue transition-colors"
                >
                  Aplicar
                </button>
              </div>
              {couponMsg && (
                <p
                  className={`text-xs ${
                    summary.couponApplied ? 'text-on-success-container' : 'text-on-error-container'
                  }`}
                >
                  {couponMsg}
                </p>
              )}

              <dl className="flex flex-col gap-2 pt-4 border-t border-dark-outline-variant text-sm">
                <div className="flex justify-between text-dark-on-surface-variant">
                  <dt>Subtotal productos</dt>
                  <dd className="tabular-nums">{formatARS(summary.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-on-success-container">
                  <dt>Descuentos</dt>
                  <dd className="tabular-nums">-{formatARS(summary.totalDiscount)}</dd>
                </div>
                <div className="flex justify-between text-dark-on-surface-variant">
                  <dt>Costo de envío</dt>
                  <dd className="tabular-nums">
                    {summary.shippingCost === 0 ? 'Gratis' : formatARS(summary.shippingCost)}
                  </dd>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-dark-outline-variant">
                  <dt className="font-headline text-base font-bold text-dark-on-surface">Total</dt>
                  <dd className="font-headline text-2xl font-bold text-dark-on-surface tabular-nums">
                    {formatARS(summary.total)}
                  </dd>
                </div>
              </dl>

              {formError && (
                <p className="text-xs text-on-error-container bg-error-container/30 border border-error-container rounded px-3 py-2">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {submitting ? 'Procesando pedido...' : 'Confirmar compra en Tiendanube'}
                </span>
              </button>
            </aside>
          </form>
        )}
      </main>
    </div>
  );
}
