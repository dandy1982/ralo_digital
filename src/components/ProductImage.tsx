import { useState } from 'react';
import {
  BatteryCharging,
  Cable,
  Cpu,
  Headphones,
  Laptop,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react';
import type { ProductCategory } from '../data/seedCatalog.ts';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: ProductCategory | string;
  className?: string;
  compact?: boolean;
  hideLabel?: boolean;
}

function getVisualType(alt: string, category?: string) {
  const lower = alt.toLowerCase();
  if (lower.includes('cargador') || lower.includes('gan')) return 'charger';
  if (lower.includes('power bank') || lower.includes('batería') || lower.includes('bateria')) return 'power';
  if (lower.includes('funda') || lower.includes('kevlar')) return 'case';
  if (lower.includes('templado') || lower.includes('vidrio')) return 'glass';
  if (lower.includes('hub') || lower.includes('usb-c') || lower.includes('macbook') || category === 'Notebooks y Hubs') return 'hub';
  if (lower.includes('auricular') || category === 'Auriculares') return 'audio';
  if (lower.includes('microsoldadura') || lower.includes('laboratorio') || lower.includes('técnico')) return 'lab';
  if (category === 'Fundas y Cargadores') return 'case';
  return 'phone';
}

export function ProductImage({
  src,
  alt,
  category,
  className = 'w-full h-full object-cover',
  compact = false,
  hideLabel = false,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const visual = getVisualType(alt, category);
    const isViolet = visual === 'audio' || visual === 'lab' || visual === 'power';

    const renderIcon = (sizeClass: string) => {
      switch (visual) {
        case 'charger':
          return <Zap className={sizeClass} />;
        case 'power':
          return <BatteryCharging className={sizeClass} />;
        case 'case':
        case 'glass':
          return <ShieldCheck className={sizeClass} />;
        case 'hub':
          return compact ? <Laptop className={sizeClass} /> : <Cable className={sizeClass} />;
        case 'audio':
          return <Headphones className={sizeClass} />;
        case 'lab':
          return <Cpu className={sizeClass} />;
        default:
          return <Smartphone className={sizeClass} />;
      }
    };

    if (compact) {
      return (
        <div
          className={`${className} bg-dark-surface-container flex items-center justify-center border border-dark-outline-variant/60 ${
            isViolet ? 'text-dark-secondary' : 'text-electric-blue'
          }`}
          role="img"
          aria-label={alt}
        >
          {renderIcon('w-5 h-5')}
        </div>
      );
    }

    return (
      <div
        className={`${className} relative bg-gradient-to-br from-dark-surface-container via-dark-surface-container-low to-dark-background flex flex-col items-center justify-center gap-3 p-5 overflow-hidden select-none`}
        role="img"
        aria-label={alt}
      >
        <div
          className={`w-16 h-16 rounded-2xl border flex items-center justify-center ${
            isViolet
              ? 'border-neon-violet/60 bg-neon-violet/10 text-dark-secondary'
              : 'border-electric-blue/60 bg-electric-blue/10 text-dark-primary'
          }`}
        >
          {renderIcon('w-8 h-8')}
        </div>
        {!hideLabel && (
          <span className="font-label text-xs text-dark-on-surface-variant text-center line-clamp-2 max-w-[220px]">
            {alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
