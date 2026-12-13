import { Camera, Clock, Mail, MapPin, MessageCircle, PlayCircle } from 'lucide-react';
import { RALO_CONTACT, type ProductCategory } from '../data/seedCatalog.ts';
import type { AppView } from './Navbar.tsx';

interface FooterProps {
  onNavigate: (view: AppView, category?: 'Todos' | ProductCategory) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-dark-surface-container-low border-t border-dark-outline-variant pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-dark-outline-variant">
          <div className="flex flex-col gap-4">
            <img
              src={RALO_CONTACT.logoSrc}
              alt="RALO Digital"
              className="h-9 w-auto self-start object-contain"
            />
            <p className="text-sm text-dark-on-surface-variant leading-relaxed">
              Venta de celulares, accesorios originales y laboratorio de servicio técnico especializado.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('service')}
                aria-label="Instagram de RALO Digital"
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface-variant hover:border-neon-violet hover:text-dark-secondary transition-colors"
              >
                <Camera className="w-4 h-4" />
              </button>
              <a
                href={RALO_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp de RALO Digital"
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface-variant hover:border-electric-blue hover:text-electric-blue transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('service')}
                aria-label="Videos de reparaciones RALO Digital"
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface-variant hover:border-electric-blue hover:text-electric-blue transition-colors"
              >
                <PlayCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-headline text-base font-bold text-dark-on-surface">Enlaces rápidos</h3>
            <ul className="flex flex-col gap-2 text-sm text-dark-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'Celulares')}
                  className="hover:text-electric-blue transition-colors"
                >
                  Celulares
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'Fundas y Cargadores')}
                  className="hover:text-electric-blue transition-colors"
                >
                  Fundas y Cargadores
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'Auriculares')}
                  className="hover:text-electric-blue transition-colors"
                >
                  Auriculares
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('service')}
                  className="hover:text-dark-secondary transition-colors"
                >
                  Servicio Técnico
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-electric-blue transition-colors"
                >
                  Panel Admin
                </button>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-headline text-base font-bold text-dark-on-surface">Contacto</h3>
            <ul className="flex flex-col gap-2.5 text-sm text-dark-on-surface-variant">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-electric-blue shrink-0 mt-0.5" />
                <span>{RALO_CONTACT.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-electric-blue shrink-0" />
                <span>{RALO_CONTACT.hours}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-electric-blue shrink-0" />
                <span>{RALO_CONTACT.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-electric-blue shrink-0" />
                <a
                  href={RALO_CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-electric-blue transition-colors tabular-nums"
                >
                  {RALO_CONTACT.whatsappDisplay}
                </a>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-headline text-base font-bold text-dark-on-surface">Medios de pago</h3>
            <div className="flex flex-wrap gap-1.5">
              {['Mercado Pago', 'Visa', 'Mastercard', 'Transferencia', 'Modo'].map((method) => (
                <span
                  key={method}
                  className="px-2.5 py-1 rounded bg-dark-surface-container border border-dark-outline-variant font-label text-xs text-dark-on-surface"
                >
                  {method}
                </span>
              ))}
            </div>
            <p className="text-sm text-dark-on-surface-variant pt-1">
              Hasta 6 cuotas sin interés y descuento por transferencia.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-dark-outline">
          <span>© 2026 RALO Digital. Todos los derechos reservados.</span>
          <span>Checkout integrado con Tiendanube</span>
        </div>
      </div>
    </footer>
  );
}
