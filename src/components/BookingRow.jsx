import { Link } from 'react-router-dom';
import { CalendarClock, MapPin } from 'lucide-react';
import { StatusBadge } from './ui';
import { fmtDay, fmtTime, money } from '../constants';
import { useAuth } from '../context/AuthContext';

export default function BookingRow({ b }) {
  const { user } = useAuth();
  const other = user.role === 'customer' ? b.providerUser?.name : user.role === 'provider' ? b.customer?.name : `${b.customer?.name} → ${b.providerUser?.name}`;
  return (
    <Link to={`/bookings/${b._id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-brand-300 hover:shadow-md">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">{b.trackingId}</span>
          <StatusBadge status={b.status} />
        </div>
        <p className="mt-1.5 truncate font-bold text-slate-900">{b.serviceName}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />{fmtDay(b.scheduledDate)}, {fmtTime(b.scheduledTime)}</span>
          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{b.area}, {b.city}</span>
          {other && <span>{other}</span>}
        </p>
      </div>
      <p className="text-lg font-extrabold text-brand-800">{money(b.price)}</p>
    </Link>
  );
}
