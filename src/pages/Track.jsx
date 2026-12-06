import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import api, { errMsg } from '../api/axios';
import { useLang } from '../context/LangContext';
import StatusStepper from '../components/StatusStepper';
import { StatusBadge, Spinner } from '../components/ui';
import { fmtDateTime, fmtDay, fmtTime } from '../constants';

export default function Track() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLang();
  const [code, setCode] = useState(id || '');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const search = async (value) => {
    setLoading(true); setError(''); setData(null);
    try { const r = await api.get(`/track/${encodeURIComponent(value.trim())}`); setData(r.data); }
    catch (e) { setError(errMsg(e)); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (id) search(id); }, [id]);

  const submit = (e) => { e.preventDefault(); if (code.trim()) navigate(`/track/${code.trim().toUpperCase()}`); };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-slate-900">{t('Track Booking')}</h1>
      <p className="mt-2 text-slate-500">Enter the tracking ID from your receipt, for example SH-2026-0001.</p>
      <form onSubmit={submit} className="mt-6 flex gap-2">
        <input className="input font-mono uppercase" placeholder="SH-2026-0001" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-primary shrink-0" disabled={loading}>{loading ? <Spinner /> : <Search className="h-4 w-4" />}{t('Track')}</button>
      </form>
      {error && <p className="mt-6 rounded-xl bg-rose-50 p-4 text-sm font-medium text-rose-700">{error}</p>}
      {data && (
        <div className="card mt-8 p-6">
          <div className="flex items-start justify-between gap-3">
            <div><p className="font-mono text-sm font-bold text-slate-500">{data.booking.trackingId}</p><h2 className="text-xl font-extrabold text-slate-900">{data.booking.serviceName}</h2>
              <p className="text-sm text-slate-500">{data.booking.area}, {data.booking.city} · {fmtDay(data.booking.scheduledDate)}, {fmtTime(data.booking.scheduledTime)}</p></div>
            <StatusBadge status={data.booking.status} />
          </div>
          <div className="mt-6"><StatusStepper status={data.booking.status} /></div>
          <h3 className="mb-3 mt-8 font-bold text-slate-900">{t('Booking history')}</h3>
          <ul className="space-y-4 border-s-2 border-brand-100 ps-5">
            {data.history.map((h, i) => (
              <li key={i} className="relative"><span className="absolute -start-[1.65rem] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-600" />
                <div className="flex items-center gap-2"><StatusBadge status={h.status} /><span className="text-xs text-slate-400">{fmtDateTime(h.createdAt)}</span></div>
                {h.note && <p className="mt-1 text-sm text-slate-500">{h.note}</p>}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
