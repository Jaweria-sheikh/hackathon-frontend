import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import api, { errMsg } from '../api/axios';
import toast from 'react-hot-toast';
import { useLang } from '../context/LangContext';
import ServiceCard from '../components/ServiceCard';
import { EmptyState, PageLoader } from '../components/ui';

export default function Services() {
  const { t, pick } = useLang();
  const [services, setServices] = useState(null);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');

  useEffect(() => { api.get('/services').then((r) => setServices(r.data.services)).catch((e) => { toast.error(errMsg(e)); setServices([]); }); }, []);

  const shown = useMemo(() => (services || []).filter((s) => (cat === 'all' || s.category === cat) && `${s.name} ${s.nameUr}`.toLowerCase().includes(q.toLowerCase())), [services, cat, q]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-slate-900">{t('Services')}</h1>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {[['all', 'All'], ['home', 'Home services'], ['healthcare', 'Healthcare']].map(([k, label]) => (
            <button key={k} onClick={() => setCat(k)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${cat === k ? 'bg-brand-700 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-brand-400'}`}>{t(label)}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
          <input className="input ps-9" placeholder={t('Search services')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="mt-8">
        {services === null ? <PageLoader /> : shown.length === 0 ? <EmptyState title="No services found" hint="Try another category or search word." /> : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{shown.map((s) => <ServiceCard key={s._id} service={s} />)}</div>
        )}
      </div>
    </div>
  );
}
