import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  Factory,
  Laptop,
  MessageCircle,
  Play,
  PlayCircle,
  Smartphone,
  X,
} from 'lucide-react';
import {
  RALO_CONTACT,
  SERVICE_BANNER_IMAGE_URL,
  TIKTOK_VIDEOS,
  type ServiceDeviceType,
  type ServiceRequestRecord,
  type TikTokVideo,
} from '../data/seedCatalog.ts';
import { ProductImage } from './ProductImage.tsx';

interface ServiceTechViewProps {
  onCreateServiceRequest: (
    req: Omit<ServiceRequestRecord, 'id' | 'createdAtIso'>
  ) => Promise<ServiceRequestRecord>;
}

export function ServiceTechView({ onCreateServiceRequest }: ServiceTechViewProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [selectedVideo, setSelectedVideo] = useState<TikTokVideo | null>(null);
  const [deviceType, setDeviceType] = useState<ServiceDeviceType>('Celular');
  const [model, setModel] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [issue, setIssue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<ServiceRequestRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!selectedVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedVideo(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedVideo]);

  const scrollCarousel = (direction: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: direction * 304, behavior: 'smooth' });
  };

  const handleRequestFromVideo = (vid: TikTokVideo) => {
    setModel(vid.title);
    setSelectedVideo(null);
    document.getElementById('turno-tecnico')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!model.trim() || !issue.trim()) {
      setErrorMsg('Indicá el modelo del equipo y la falla que presenta.');
      return;
    }

    setSubmitting(true);
    try {
      const ticketNumber = `LAB-${Math.floor(1000 + Math.random() * 9000)}`;
      const created = await onCreateServiceRequest({
        ticketNumber,
        userId: null,
        deviceType,
        model: model.trim(),
        issue: issue.trim(),
        contactPhone: contactPhone.trim(),
        status: 'new',
      });
      setSubmittedTicket(created);
      setModel('');
      setIssue('');
      setContactPhone('');
    } catch {
      setErrorMsg('No pudimos registrar la consulta. Probá nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pt-8 pb-14">
        <div className="rounded-lg bg-dark-surface-container-low border border-neon-violet overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-dark-secondary uppercase tracking-wider">
              <Factory className="w-4 h-4" />
              Laboratorio RALO Digital
            </span>
            <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-extrabold text-dark-on-surface text-balance leading-tight">
              Reparación profesional con garantía escrita
            </h1>
            <p className="text-base text-dark-on-surface-variant max-w-prose text-pretty">
              Cambio de pantallas originales, baterías certificadas, microsoldadura de placa y mantenimiento de notebooks en el día.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#turno-tecnico"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-electric-blue text-on-electric-blue font-label text-sm font-semibold hover:bg-dark-primary-container transition-colors"
              >
                <span>Solicitar presupuesto</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={`${RALO_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                  'Hola RALO Digital, necesito consultar por servicio técnico'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-neon-violet bg-dark-surface-container text-dark-secondary font-label text-sm font-semibold hover:bg-dark-surface-container-high transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp directo</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 h-full bg-dark-surface-container">
            <ProductImage
              src={SERVICE_BANNER_IMAGE_URL}
              alt="Técnico de RALO Digital trabajando en placa bajo microscopio"
              category="Notebooks y Hubs"
              className="w-full h-72 sm:h-96 lg:h-[420px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* TikTok Repairs Carousel */}
      <section id="reparaciones-tiktok" className="max-w-7xl mx-auto px-4 lg:px-8 pb-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 font-label text-xs text-dark-primary">
              <PlayCircle className="w-4 h-4" />
              {RALO_CONTACT.tiktokHandle.toUpperCase()} EN TIKTOK
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-dark-on-surface">
              Reparaciones reales paso a paso
            </h2>
            <p className="text-sm text-dark-on-surface-variant">
              Mirá cómo trabaja nuestro equipo técnico en el laboratorio antes de traer tu dispositivo.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Videos anteriores"
              className="inline-flex items-center justify-center w-10 h-10 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-electric-blue hover:text-electric-blue transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Siguientes videos"
              className="inline-flex items-center justify-center w-10 h-10 rounded border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-electric-blue hover:text-electric-blue transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
          role="region"
          aria-label="Carrusel de videos de TikTok de reparaciones"
        >
          {TIKTOK_VIDEOS.map((vid) => (
            <article
              key={vid.id}
              className="w-64 sm:w-72 shrink-0 snap-start rounded-lg bg-dark-surface-container-low border border-dark-outline-variant hover:border-neon-violet overflow-hidden flex flex-col transition-colors"
            >
              <button
                type="button"
                onClick={() => setSelectedVideo(vid)}
                className="relative aspect-[9/16] w-full bg-dark-surface-container overflow-hidden text-left group"
                aria-label={`Reproducir video de TikTok: ${vid.title}`}
              >
                <ProductImage
                  src={vid.image}
                  alt={vid.title}
                  category="Celulares"
                  hideLabel
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded bg-dark-background/85 border border-dark-outline-variant font-label text-xs text-dark-on-surface">
                    {RALO_CONTACT.tiktokHandle}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-dark-background/85 font-label text-xs text-dark-on-surface tabular-nums">
                    {vid.duration}
                  </span>
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-14 h-14 rounded-full bg-dark-background/80 border border-electric-blue text-dark-on-surface flex items-center justify-center group-hover:bg-electric-blue transition-colors">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-dark-background via-dark-background/85 to-transparent p-4 flex flex-col gap-1.5">
                  <h3 className="font-title font-bold text-sm text-dark-on-surface text-balance">
                    {vid.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-dark-on-surface-variant">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Eye className="w-3.5 h-3.5 text-dark-secondary" />
                      {vid.views}
                    </span>
                    <span className="font-label text-dark-primary">Ver video</span>
                  </div>
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Lab Specialties & What We Do */}
      <section id="especialidades" className="max-w-7xl mx-auto px-4 lg:px-8 pb-14">
        <div className="mb-6">
          <h2 className="font-headline text-2xl font-bold text-dark-on-surface">¿Qué reparamos?</h2>
          <p className="text-sm text-dark-on-surface-variant">
            Repuestos seleccionados y pruebas de control de calidad en cada entrega.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <article className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-5 flex flex-col gap-3">
              <div className="w-11 h-11 rounded-full border-2 border-electric-blue bg-dark-surface-container-lowest flex items-center justify-center text-dark-primary">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="font-headline text-base font-bold text-dark-on-surface">
                Pantallas y Módulos
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                Módulos OLED originales y programación de True Tone / Face ID.
              </p>
            </article>

            <article className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-5 flex flex-col gap-3">
              <div className="w-11 h-11 rounded-full border-2 border-neon-violet bg-dark-surface-container-lowest flex items-center justify-center text-dark-secondary">
                <BatteryCharging className="w-5 h-5" />
              </div>
              <h3 className="font-headline text-base font-bold text-dark-on-surface">
                Cambio de Baterías
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                Baterías de alta capacidad con sellado hermético en 60 minutos.
              </p>
            </article>

            <article className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-5 flex flex-col gap-3">
              <div className="w-11 h-11 rounded-full border-2 border-electric-blue bg-dark-surface-container-lowest flex items-center justify-center text-dark-primary">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-headline text-base font-bold text-dark-on-surface">
                Microsoldadura
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                Reparación de placas, IC de carga, audio y equipos mojados.
              </p>
            </article>

            <article className="rounded-md bg-dark-surface-container-low border border-dark-outline-variant p-5 flex flex-col gap-3">
              <div className="w-11 h-11 rounded-full border-2 border-neon-violet bg-dark-surface-container-lowest flex items-center justify-center text-dark-secondary">
                <Laptop className="w-5 h-5" />
              </div>
              <h3 className="font-headline text-base font-bold text-dark-on-surface">
                Notebooks & Mac
              </h3>
              <p className="text-sm text-dark-on-surface-variant">
                Limpieza térmica, pasta MX-6, upgrade SSD y cambio de teclados.
              </p>
            </article>
          </div>

          <div className="lg:col-span-5 rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden">
            <img
              src={RALO_CONTACT.labGraphicSrc}
              alt="RALO Digital — Soluciones tecnológicas para tu día a día"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Diagnostic Quote Form */}
      <section id="turno-tecnico" className="max-w-7xl mx-auto px-4 lg:px-8 pb-16">
        <div className="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <span className="font-label text-xs font-semibold text-dark-secondary">
              DIAGNÓSTICO EN 15 MINUTOS
            </span>
            <h2 className="font-headline text-2xl font-bold text-dark-on-surface text-balance">
              Consultá el costo de tu reparación
            </h2>
            <p className="text-sm sm:text-base text-dark-on-surface-variant">
              Indicá el modelo de tu equipo y la falla para recibir un presupuesto estimado y coordinar turno en sucursal ({RALO_CONTACT.address}).
            </p>
            <div className="flex flex-col gap-2 text-sm text-dark-on-surface-variant pt-1">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-electric-blue" />
                Diagnóstico inicial sin cargo
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-electric-blue" />
                Garantía escrita de 90 días
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="srv-device" className="font-label text-xs text-dark-on-surface-variant">
                Tipo de equipo
              </label>
              <select
                id="srv-device"
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value as ServiceDeviceType)}
                className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface focus:border-electric-blue focus:outline-none"
              >
                <option value="Celular">Celular (iPhone / Android)</option>
                <option value="Notebook">Notebook / MacBook</option>
                <option value="Tablet">iPad / Tablet</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="srv-model" className="font-label text-xs text-dark-on-surface-variant">
                Marca y modelo
              </label>
              <input
                id="srv-model"
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Ej. iPhone 14 Pro / Galaxy S23"
                className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="srv-phone" className="font-label text-xs text-dark-on-surface-variant">
                WhatsApp de contacto
              </label>
              <input
                id="srv-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+54 9 358 ..."
                className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="srv-issue" className="font-label text-xs text-dark-on-surface-variant">
                ¿Qué problema presenta?
              </label>
              <input
                id="srv-issue"
                type="text"
                required
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                placeholder="Ej. Pantalla astillada, no carga..."
                className="w-full px-4 py-2.5 rounded bg-dark-surface-container border border-dark-outline-variant text-sm text-dark-on-surface placeholder:text-dark-outline focus:border-electric-blue focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p className="sm:col-span-2 text-xs text-on-error-container">{errorMsg}</p>
            )}

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-neon-violet text-on-neon-violet font-label text-sm font-semibold hover:bg-dark-secondary-container transition-colors disabled:opacity-50"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{submitting ? 'Registrando...' : 'Enviar solicitud al laboratorio'}</span>
              </button>

              {submittedTicket && (
                <div className="flex flex-wrap items-center gap-3 text-sm text-on-success-container">
                  <span>
                    Ticket <strong>#{submittedTicket.ticketNumber}</strong> registrado.
                  </span>
                  <a
                    href={`${RALO_CONTACT.whatsappUrl}?text=${encodeURIComponent(
                      `Hola RALO Digital! Ticket #${submittedTicket.ticketNumber} (${submittedTicket.deviceType} ${submittedTicket.model}): ${submittedTicket.issue}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-label text-xs text-electric-blue"
                  >
                    Abrir en WhatsApp
                  </a>
                </div>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* TikTok Video Modal */}
      {selectedVideo && (
        <>
          <div
            onClick={() => setSelectedVideo(null)}
            className="fixed inset-0 z-50 bg-dark-background/85 backdrop-blur-xs"
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tiktok-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-md rounded-lg bg-dark-surface-container-low border border-neon-violet overflow-hidden flex flex-col">
              <header className="flex items-center justify-between p-4 border-b border-dark-outline-variant">
                <div className="flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-dark-secondary" />
                  <h3 id="tiktok-modal-title" className="font-headline text-base font-bold text-dark-on-surface">
                    {selectedVideo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  aria-label="Cerrar video"
                  className="w-9 h-9 rounded border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface hover:border-electric-blue flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              <div className="relative aspect-[9/12] bg-dark-surface-container overflow-hidden">
                <ProductImage
                  src={selectedVideo.image}
                  alt={selectedVideo.title}
                  category="Celulares"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-background via-transparent to-transparent flex flex-col justify-end p-4 gap-1">
                  <span className="font-label text-xs text-dark-secondary">
                    {RALO_CONTACT.tiktokHandle}
                  </span>
                  <p className="text-sm text-dark-on-surface">{selectedVideo.desc}</p>
                </div>
              </div>

              <footer className="p-4 flex items-center justify-between gap-4 bg-dark-surface-container">
                <span className="font-label text-xs text-dark-on-surface-variant tabular-nums">
                  {selectedVideo.views} · {selectedVideo.duration}
                </span>
                <button
                  type="button"
                  onClick={() => handleRequestFromVideo(selectedVideo)}
                  className="px-4 py-2 rounded bg-electric-blue text-on-electric-blue font-label text-xs font-semibold hover:bg-dark-primary-container transition-colors"
                >
                  Quiero esta reparación
                </button>
              </footer>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
