import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import BookingRow from '../../components/BookingRow';
import { EmptyState, PageLoader } from '../../components/ui';

const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

export default function Bookings() {
  const { user } = useAuth();
  const { t } = useLang();
  const [bookings, setBookings] = useState(null);
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      api.get('/bookings', { params: { status, category, q } }).then((r) => setBookings(r.data.bookings)).catch(() => setBookings([]));
    }, 250); // wait a moment while typing
    return () => clearTimeout(timer);
  }, [status, category, q]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">{user.role === 'customer' ? t('My bookings') : t('Bookings')}</h1>
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1"><Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" /><input className="input ps-9" placeholder="Search by tracking ID, service or area" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{t(s)}</option>)}</select>
        <select className="input !w-auto" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option><option value="home">{t('Home services')}</option><option value="healthcare">{t('Healthcare')}</option></select>
      </div>
      {bookings === null ? <PageLoader /> : bookings.length === 0 ? (
        <EmptyState title="No bookings found" hint="Change your filters or book a new service.">{user.role === 'customer' && <Link to="/services" className="btn-primary">{t('Browse services')}</Link>}</EmptyState>
      ) : <div className="space-y-3">{bookings.map((b) => <BookingRow key={b._id} b={b} />)}</div>}
    </div>
  );
}
