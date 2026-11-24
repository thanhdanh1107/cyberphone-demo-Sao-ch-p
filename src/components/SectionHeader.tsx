import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function SectionHeader({
  icon,
  title,
  subtitle,
  href,
  linkLabel = 'Xem tất cả',
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          {icon}
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">{title}</h2>
        </div>
        {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="hidden items-center gap-2 rounded-full border border-cyan-400/40 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-400/10 md:flex">
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}
