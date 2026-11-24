import type { Product } from '@/lib/types';
import { Headphones, Plug, Shield, Smartphone, Watch, Zap } from 'lucide-react';

export function ProductVisual({ product, size = 'md' }: { product: Product; size?: 'sm' | 'md' | 'lg' }) {
  const iconClass = size === 'lg' ? 'h-24 w-24 sm:h-28 sm:w-28' : size === 'sm' ? 'h-10 w-10' : 'h-16 w-16';
  const wrapClass = size === 'lg' ? 'h-56 sm:h-64 lg:h-72' : size === 'sm' ? 'h-20' : 'h-36';
  const name = product.name.toLowerCase();

  let Icon = Smartphone;
  if (name.includes('airpods') || name.includes('tai nghe')) Icon = Headphones;
  else if (name.includes('watch') || name.includes('dây đeo')) Icon = Watch;
  else if (name.includes('sạc') || name.includes('cáp')) Icon = Plug;
  else if (name.includes('ốp') || name.includes('cường lực')) Icon = Shield;
  else if (name.includes('magsafe')) Icon = Zap;

  return (
    <div className={`group relative flex ${wrapClass} items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-slate-900`}>
      {product.image_url ? (
        <>
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent" />
        </>
      ) : (
        <>
          <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-cyan-400/20 blur-2xl" />
          <div className="absolute -bottom-8 -left-10 h-28 w-28 rounded-full bg-blue-600/25 blur-2xl" />
          <div className="absolute inset-x-8 bottom-5 h-1 rounded-full bg-cyan-400/30 blur-sm" />
          <Icon className={`${iconClass} relative z-[1] text-cyan-200 drop-shadow-[0_0_18px_rgba(56,189,248,.7)]`} />
        </>
      )}
    </div>
  );
}
