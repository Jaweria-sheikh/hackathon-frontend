import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import api, { errMsg } from '../../api/axios';
import { fmtDateTime, money } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import { EmptyState, PageLoader, Spinner } from '../../components/ui';

export default function Wallet() {
  const { user, refresh } = useAuth();
  const { t } = useLang();
  const [data, setData] = useState(null);
  const [amount, setAmount] = useState(1000);
  const [busy, setBusy] = useState(false);
  const idemKey = useRef(crypto.randomUUID()); // new key only after a successful top-up

  const load = () => api.get('/wallet').then((r) => setData(r.data));
  useEffect(() => { load(); refresh(); }, []);

  const topUp = async () => {
    const n = Number(amount);
    if (!Number.isInteger(n) || n < 100 || n > 50000) return toast.error('Enter a whole amount between Rs. 100 and Rs. 50,000');
    setBusy(true);
    try {
      await api.post('/wallet/topup', { amount: n }, { headers: { 'Idempotency-Key': idemKey.current } });
      idemKey.current = crypto.randomUUID();
      toast.success(`${money(n)} added (simulated)`);
      await load(); refresh();
    } catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };

  if (!data) return <PageLoader />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('Sahulat Wallet')}</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="hero-bg relative overflow-hidden rounded-3xl p-7 text-white">
          <div className="hero-pattern absolute inset-0" />
          <div className="relative"><p className="text-sm text-brand-100/80">{t('Balance')}</p><p className="mt-1 text-4xl font-extrabold">{money(data.balance)}</p><p className="mt-6 text-sm text-brand-100/80">{user.name}</p></div>
        </div>
        <div className="card p-6">
          <h2 className="font-bold text-slate-900">{t('Top up')} <span className="text-xs font-normal text-slate-400">(simulated, no real money)</span></h2>
          <div className="mt-4 flex flex-wrap gap-2">{[500, 1000, 2000, 5000].map((v) => <button key={v} onClick={() => setAmount(v)} className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${Number(amount) === v ? 'bg-brand-700 text-white ring-brand-700' : 'bg-white text-slate-600 ring-slate-200 hover:ring-brand-400'}`}>{money(v)}</button>)}</div>
          <div className="mt-4 flex gap-2"><input type="number" min="100" max="50000" step="100" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} /><button onClick={topUp} disabled={busy} className="btn-primary shrink-0">{busy && <Spinner />}{t('Top up')}</button></div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-bold text-slate-900">Transactions</h2>
        {data.transactions.length === 0 ? <EmptyState title="No transactions yet" /> : (
          <ul className="card divide-y divide-slate-100">
            {data.transactions.map((x) => {
              const out = x.type === 'payment';
              return (
                <li key={x._id} className="flex items-center gap-4 p-4">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${out ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-700'}`}>{out ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{x.description}</p><p className="text-xs text-slate-400">{fmtDateTime(x.createdAt)} · balance {money(x.balanceAfter)}</p></div>
                  <p className={`font-extrabold ${out ? 'text-rose-600' : 'text-brand-700'}`}>{out ? '-' : '+'}{money(x.amount)}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
