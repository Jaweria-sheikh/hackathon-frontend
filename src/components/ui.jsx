import { Loader2, Inbox } from 'lucide-react';
import { STATUS_STYLE } from '../constants';
import { useLang } from '../context/LangContext';

export const Spinner = ({ className = 'h-5 w-5' }) => <Loader2 className={`animate-spin ${className}`} />;

export const PageLoader = () => (
  <div className="flex justify-center py-24 text-brand-700"><Spinner className="h-8 w-8" /></div>
);

export const Logo = ({ light = false }) => (
  <span className="flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-900 text-lg font-extrabold text-marigold-400 shadow-sm ring-1 ring-white/20">S</span>
    <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-brand-900'}`}>Sahulat</span>
  </span>
);

export const EmptyState = ({ title, hint, children }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center">
    <Inbox className="h-10 w-10 text-slate-300" />
    <p className="mt-3 font-semibold text-slate-700">{title}</p>
    {hint && <p className="mt-1 max-w-sm text-sm text-slate-500">{hint}</p>}
    {children && <div className="mt-5">{children}</div>}
  </div>
);

export const StatusBadge = ({ status }) => {
  const { t } = useLang();
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLE[status] || 'bg-slate-100 text-slate-700 ring-slate-200'}`}>{t(status)}</span>;
};

const TONES = {
  brand: 'bg-brand-50 text-brand-700',
  amber: 'bg-amber-50 text-amber-700',
  sky: 'bg-sky-50 text-sky-700',
  violet: 'bg-violet-50 text-violet-700',
  rose: 'bg-rose-50 text-rose-700',
};
export const StatCard = ({ icon: Icon, label, value, tone = 'brand' }) => (
  <div className="card flex items-center gap-4 p-5">
    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}><Icon className="h-6 w-6" /></span>
    <div className="min-w-0">
      <p className="truncate text-sm text-slate-500">{label}</p>
      <p className="truncate text-2xl font-extrabold text-slate-900">{value}</p>
    </div>
  </div>
);

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
  </label>
);

export const BarList = ({ rows, empty = 'No data yet' }) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="py-6 text-center text-sm text-slate-400">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between text-sm"><span className="truncate font-medium text-slate-700">{r.label}</span><span className="font-bold text-slate-900">{r.value}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400" style={{ width: `${(r.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
};
