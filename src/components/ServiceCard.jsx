import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { ICONS, money } from '../constants';
import { useLang } from '../context/LangContext';

export default function ServiceCard({ service }) {
  const { t, pick } = useLang();
  const Icon = ICONS[service.icon] || Wrench;
  const health = service.category === 'healthcare';
  return (
    <Link to={`/book/${service._id}`} className="card group flex flex-col p-5 transition hover:border-brand-300 hover:shadow-lg">
      <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${health ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-700'}`}><Icon className="h-6 w-6" /></span>
      <h3 className="mt-4 text-lg font-bold text-slate-900">{pick(service.name, service.nameUr)}</h3>
      <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{service.description}</p>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-sm text-slate-500">{t('From')} <b className="text-base text-slate-900">{money(service.price)}</b></span>
        <span className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white transition group-hover:bg-brand-800">{t('Book now')}</span>
      </div>
    </Link>
  );
}
