import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CalendarCheck, CheckCircle2, Clock, Coins, HandCoins, ShieldCheck, TrendingUp, Users, Wallet } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import { BarList, EmptyState, PageLoader, StatCard } from '../../components/ui';
import BookingRow from '../../components/BookingRow';
import StatusStepper from '../../components/StatusStepper';
import { money } from '../../constants';

const ACTIVE = ['Requested', 'Accepted', 'On the way', 'In Progress'];

function CustomerHome() {
  const { user, refresh } = useAuth();
  const { t } = useLang();
  const [bookings, setBookings] = useState(null);
  useEffect(() => { refresh(); api.get('/bookings').then((r) => setBookings(r.data.bookings)); }, []);
  if (!bookings) return <PageLoader />;
  const active = bookings.filter((b) => ACTIVE.includes(b.status));
  const latest = active[0];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('Welcome back')}, {user.name.split(' ')[0]}</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Clock} tone="amber" label={t('Active bookings')} value={active.length} />
        <StatCard icon={CheckCircle2} label={t('Completed jobs')} value={bookings.filter((b) => b.status === 'Completed').length} />
        <StatCard icon={Wallet} tone="sky" label={t('Wallet balance')} value={money(user.walletBalance)} />
      </div>
      {latest && (
        <Link to={`/bookings/${latest._id}`} className="card block p-6 transition hover:border-brand-300">
          <div className="mb-5 flex items-center justify-between"><p className="font-bold text-slate-900">{latest.serviceName}</p><span className="font-mono text-xs font-bold text-slate-500">{latest.trackingId}</span></div>
          <StatusStepper status={latest.status} />
        </Link>
      )}
      <div>
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-slate-900">{t('Recent bookings')}</h2><Link to="/bookings" className="text-sm font-semibold text-brand-700">{t('View all')}</Link></div>
        {bookings.length === 0 ? <EmptyState title="No bookings yet" hint="Pick a service and your first booking will show up here."><Link to="/services" className="btn-primary">{t('Browse services')}</Link></EmptyState>
          : <div className="space-y-3">{bookings.slice(0, 4).map((b) => <BookingRow key={b._id} b={b} />)}</div>}
      </div>
    </div>
  );
}

function ProviderHome() {
  const { user, refresh } = useAuth();
  const { t } = useLang();
  const [state, setState] = useState(null);
  useEffect(() => {
    refresh();
    Promise.all([api.get('/providers/me'), api.get('/bookings')]).then(([p, b]) => setState({ provider: p.data.provider, bookings: b.data.bookings }));
  }, []);
  if (!state) return <PageLoader />;
  const { provider, bookings } = state;

  if (!provider || provider.status !== 'approved') {
    const text = !provider ? ['Complete your application', 'Tell us about your skills and upload your documents. An admin will review it.']
      : provider.status === 'pending' ? ['Application under review', 'We are checking your documents. You will get a notification once approved.']
      : ['Application rejected', provider.rejectionReason || 'Please fix the issue and apply again.'];
    return (
      <div className="card p-8 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-brand-600" />
        <h1 className="mt-4 text-xl font-extrabold text-slate-900">{text[0]}</h1>
        <p className="mx-auto mt-2 max-w-md text-slate-500">{text[1]}</p>
        {(!provider || provider.status === 'rejected') && <Link to="/provider/apply" className="btn-primary mt-6">{t('Apply as provider')}</Link>}
      </div>
    );
  }
  const newOnes = bookings.filter((b) => b.status === 'Requested');
  return (
    <div className="space-y-6">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">{t('Welcome back')}, {user.name.split(' ')[0]}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Clock} tone="amber" label="New requests" value={newOnes.length} />
        <StatCard icon={Briefcase} tone="violet" label={t('Active bookings')} value={bookings.filter((b) => ACTIVE.includes(b.status)).length} />
        <StatCard icon={CheckCircle2} label={t('Completed jobs')} value={bookings.filter((b) => b.status === 'Completed').length} />
        <StatCard icon={Coins} tone="sky" label="Earnings (wallet)" value={money(user.walletBalance)} />
      </div>
      <div>
        <h2 className="mb-3 font-bold text-slate-900">New requests</h2>
        {newOnes.length === 0 ? <EmptyState title="No new requests" hint="New bookings will appear here and in your notifications." /> : <div className="space-y-3">{newOnes.map((b) => <BookingRow key={b._id} b={b} />)}</div>}
      </div>
    </div>
  );
}

function AdminHome() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)); }, []);
  if (!s) return <PageLoader />;
  const max = Math.max(1, ...s.daily.map((d) => d.gross));
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Admin overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Users} label="Customers" value={s.counts.customers} />
        <StatCard icon={ShieldCheck} tone="violet" label="Approved providers" value={s.counts.providers} />
        <Link to="/admin/providers"><StatCard icon={Clock} tone="amber" label="Pending applications" value={s.counts.pending} /></Link>
        <StatCard icon={CalendarCheck} tone="sky" label="Total bookings" value={s.counts.totalBookings} />
        <StatCard icon={TrendingUp} label="Gross value (completed, simulated)" value={money(s.revenue.gross)} />
        <StatCard icon={HandCoins} tone="amber" label="Platform commission" value={money(s.revenue.commission)} />
      </div>

      <div className="card p-6">
        <h2 className="font-bold text-slate-900">Completed job value, last 14 days</h2>
        {s.daily.length === 0 ? <p className="py-10 text-center text-sm text-slate-400">No completed jobs in this period yet</p> : (
          <div className="mt-6 flex h-44 items-end gap-2" dir="ltr">
            {s.daily.map((d) => (
              <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.date}: ${money(d.gross)} (commission ${money(d.commission)})`}>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-brand-800 to-brand-400" style={{ height: `${Math.max(4, (d.gross / max) * 100)}%` }} />
                <span className="text-[10px] text-slate-400">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6"><h2 className="mb-4 font-bold text-slate-900">Bookings by status</h2><BarList rows={s.byStatus} /></div>
        <div className="card p-6"><h2 className="mb-4 font-bold text-slate-900">Bookings by category</h2><BarList rows={s.byCategory.map((r) => ({ ...r, label: r.label === 'home' ? 'Home services' : 'Healthcare' }))} /></div>
        <div className="card p-6"><h2 className="mb-4 font-bold text-slate-900">Top areas</h2><BarList rows={s.byArea} /></div>
      </div>
    </div>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  if (user.role === 'admin') return <AdminHome />;
  if (user.role === 'provider') return <ProviderHome />;
  return <CustomerHome />;
}
