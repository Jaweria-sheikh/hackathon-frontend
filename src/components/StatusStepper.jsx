import { Check } from 'lucide-react';
import { FLOW } from '../constants';
import { useLang } from '../context/LangContext';

export default function StatusStepper({ status }) {
  const { t } = useLang();
  if (status === 'Cancelled') {
    return <div className="rounded-xl bg-rose-50 p-3 text-center text-sm font-semibold text-rose-700">{t('Cancelled')}</div>;
  }
  const current = FLOW.indexOf(status);
  return (
    <ol className="flex items-start" dir="ltr">
      {FLOW.map((s, i) => (
        <li key={s} className="relative flex-1 text-center">
          {i > 0 && <span className={`absolute top-4 left-0 h-0.5 w-full -translate-x-1/2 ${i <= current ? 'bg-brand-600' : 'bg-slate-200'}`} />}
          <span className={`relative z-10 mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i <= current ? 'bg-brand-700 text-white' : 'bg-slate-200 text-slate-500'} ${i === current ? 'ring-4 ring-brand-200' : ''}`}>
            {i < current ? <Check className="h-4 w-4" /> : i + 1}
          </span>
          <span className={`mt-2 block px-0.5 text-[11px] leading-tight ${i <= current ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>{t(s)}</span>
        </li>
      ))}
    </ol>
  );
}
