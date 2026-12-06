import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BadgeCheck, Wallet as WalletIcon } from 'lucide-react';
import api, { errMsg } from '../api/axios';
import { CITIES, ICONS, money } from '../constants';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { Field, PageLoader, Spinner } from '../components/ui';

export default function Book() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refresh } = useAuth();
  const { t, pick } = useLang();
  const [service, setService] = useState(null);
  const [providers, setProviders] = useState(null);
  const [providerId, setProviderId] = useState('');
  const [f, setF] = useState({ city: 'Karachi', area: CITIES.Karachi[0], address: '', scheduledDate: '', scheduledTime: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const [lowFunds, setLowFunds] = useState(false);
  const idemKey = useRef(crypto.randomUUID()); // same key for retries of this booking -> never charged twice
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { refresh(); api.get(`/services/${id}`).then((r) => setService(r.data.service)).catch((e) => { toast.error(errMsg(e)); navigate('/services'); }); }, [id]);
  useEffect(() => {
    setProviders(null); setProviderId('');
    api.get('/providers', { params: { service: id, city: f.city } }).then((r) => setProviders(r.data.providers)).catch(() => setProviders([]));
  }, [id, f.city]);

  const submit = async (e) => {
    e.preventDefault();
    const problem = !providerId ? 'Please choose a provider'
      : f.address.trim().length < 10 ? 'Please enter your complete address (at least 10 characters)'
      : !f.scheduledDate || !f.scheduledTime ? 'Please choose a date and time' : null;
    if (problem) return toast.error(problem);
    setBusy(true); setLowFunds(false);
    try {
      const { data } = await api.post('/bookings', { serviceId: id, providerId, ...f }, { headers: { 'Idempotency-Key': idemKey.current } });
      toast.success('Booking placed and paid');
      refresh();
      navigate(`/bookings/${data.booking._id}`);
    } catch (err) {
      if (err.response?.status === 402) setLowFunds(true);
      toast.error(errMsg(err));
    } finally { setBusy(false); }
  };

  if (!service) return <PageLoader />;
  const Icon = ICONS[service.icon];
  const short = user.walletBalance < service.price;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-slate-900">{pick(service.name, service.nameUr)}</h1>
      <p className="mt-1 text-slate-500">{service.description}</p>
      <form onSubmit={submit} className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_340px]" noValidate>
        <div className="space-y-6">
          <div className="card space-y-4 p-6">
            <h2 className="font-bold text-slate-900">Where and when</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('City')}><select className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value, area: CITIES[e.target.value][0] })}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label={t('Area')}><select className="input" value={f.area} onChange={set('area')}>{CITIES[f.city].map((a) => <option key={a}>{a}</option>)}</select></Field>
            </div>
            <Field label={t('Full address')}><input className="input" placeholder="House / flat number, street, landmark" value={f.address} onChange={set('address')} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('Date')}><input type="date" min={today} className="input" value={f.scheduledDate} onChange={set('scheduledDate')} /></Field>
              <Field label={t('Time')}><input type="time" className="input" value={f.scheduledTime} onChange={set('scheduledTime')} /></Field>
            </div>
            <Field label={t('Notes (optional)')}><textarea rows={3} maxLength={300} className="input" value={f.notes} onChange={set('notes')} placeholder="Anything the provider should know" /></Field>
          </div>

          <div className="card p-6">
            <h2 className="font-bold text-slate-900">{t('Choose a provider')}</h2>
            <div className="mt-4 space-y-3">
              {providers === null && <PageLoader />}
              {providers?.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No verified providers for this service in {f.city} yet. Try another city.</p>}
              {providers?.map((p) => (
                <label key={p._id} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${providerId === p._id ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input type="radio" name="provider" className="mt-1 accent-brand-700" checked={providerId === p._id} onChange={() => setProviderId(p._id)} />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-bold text-slate-900">{p.user.name}{p.verified && <BadgeCheck className="h-4 w-4 text-brand-600" title={t('Verified')} />}</p>
                    <p className="text-sm text-slate-600">{p.profession} · {p.experienceYears} yrs · {p.area}, {p.city}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{p.bio}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="card space-y-4 p-6 lg:sticky lg:top-24">
          <h2 className="font-bold text-slate-900">{t('Booking summary')}</h2>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">{Icon && <Icon className="h-5 w-5 text-brand-700" />}<span className="text-sm font-semibold">{pick(service.name, service.nameUr)}</span></div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">{t('Service charge')}</dt><dd className="font-bold">{money(service.price)}</dd></div>
            <div className="flex justify-between"><dt className="flex items-center gap-1.5 text-slate-500"><WalletIcon className="h-4 w-4" />{t('Wallet balance')}</dt><dd className={`font-bold ${short ? 'text-rose-600' : 'text-brand-700'}`}>{money(user.walletBalance)}</dd></div>
          </dl>
          {(short || lowFunds) && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Your balance is not enough. <Link to="/wallet" className="font-bold underline">Top up your wallet</Link> and come back.</p>}
          <button className="btn-primary w-full" disabled={busy || short}>{busy && <Spinner />}{t('Pay and book')} · {money(service.price)}</button>
          <p className="text-center text-xs text-slate-400">Cancel before the job starts for a full refund.</p>
        </aside>
      </form>
    </div>
  );
}
