import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { ArrowLeft, BadgeCheck, Phone, Printer } from 'lucide-react';
import api, { errMsg } from '../../api/axios';
import { NEXT, fmtDateTime, fmtDay, fmtTime, money } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import { Logo, PageLoader, Spinner, StatusBadge } from '../../components/ui';
import StatusStepper from '../../components/StatusStepper';

const ACTION_LABEL = { Accepted: 'Accept job', 'On the way': "I'm on the way", 'In Progress': 'Start work', Completed: 'Mark as completed', Cancelled: 'Cancel booking' };

export default function BookingDetails() {
  const { id } = useParams();
  const { user, refresh } = useAuth();
  const { t } = useLang();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');

  const load = useCallback(() => api.get(`/bookings/${id}`).then((r) => setData(r.data)).catch((e) => toast.error(errMsg(e))), [id]);
  // Live tracking: refresh every 15 seconds
  useEffect(() => { load(); const timer = setInterval(() => !document.hidden && load(), 15000); return () => clearInterval(timer); }, [load]);

  const move = async (status) => {
    if (status === 'Cancelled' && !window.confirm('Cancel this booking? The full amount goes back to the customer wallet.')) return;
    setBusy(status);
    try { await api.patch(`/bookings/${id}/status`, { status }); toast.success(`Booking is now "${status}"`); await load(); refresh(); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(''); }
  };

  if (!data) return <PageLoader />;
  const { booking: b, history, transactions, provider } = data;
  let actions = NEXT[b.status] || [];
  if (user.role === 'customer') actions = actions.filter((s) => s === 'Cancelled');
  const trackUrl = `${window.location.origin}/track/${b.trackingId}`;
  const payment = transactions.find((x) => x.type === 'payment');
  const refund = transactions.find((x) => x.type === 'refund');

  return (
    <div className="space-y-6">
      <Link to="/bookings" className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-700"><ArrowLeft className="h-4 w-4 rtl:rotate-180" />{t('Bookings')}</Link>

      <div className="no-print card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="font-mono text-sm font-bold text-slate-500">{b.trackingId}</p><h1 className="text-2xl font-extrabold text-slate-900">{b.serviceName}</h1></div>
          <StatusBadge status={b.status} />
        </div>
        <div className="mt-6"><StatusStepper status={b.status} /></div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="no-print space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h2 className="mb-4 font-bold text-slate-900">Job details</h2>
            <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <div><dt className="text-slate-500">{t('Date')} & {t('Time')}</dt><dd className="font-semibold">{fmtDay(b.scheduledDate)}, {fmtTime(b.scheduledTime)}</dd></div>
              <div><dt className="text-slate-500">{t('Area')}</dt><dd className="font-semibold">{b.area}, {b.city}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate-500">{t('Full address')}</dt><dd className="font-semibold">{b.address}</dd></div>
              <div><dt className="text-slate-500">{t('Customer')}</dt><dd className="font-semibold">{b.customer.name}</dd>{user.role !== 'customer' && <a href={`tel:${b.customer.phone}`} className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700"><Phone className="h-3 w-3" />{b.customer.phone}</a>}</div>
              <div><dt className="text-slate-500">{t('Provider')}</dt><dd className="flex items-center gap-1.5 font-semibold">{b.providerUser.name}{provider?.verified && <BadgeCheck className="h-4 w-4 text-brand-600" />}</dd>{user.role !== 'provider' && <a href={`tel:${b.providerUser.phone}`} className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700"><Phone className="h-3 w-3" />{b.providerUser.phone}</a>}</div>
              {b.notes && <div className="sm:col-span-2"><dt className="text-slate-500">{t('Notes (optional)')}</dt><dd>{b.notes}</dd></div>}
            </dl>
          </div>

          <div className="card p-6">
            <h2 className="mb-5 font-bold text-slate-900">{t('Booking history')}</h2>
            <ul className="space-y-5 border-s-2 border-brand-100 ps-5">
              {history.map((h) => (
                <li key={h._id} className="relative"><span className="absolute -start-[1.65rem] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-600" />
                  <div className="flex flex-wrap items-center gap-2"><StatusBadge status={h.status} /><span className="text-xs text-slate-400">{fmtDateTime(h.createdAt)}</span></div>
                  <p className="mt-1 text-sm text-slate-500">{h.note && `${h.note} · `}by {h.changedBy?.name || 'system'} ({h.changedByRole})</p></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-6">
          {actions.length > 0 && (
            <div className="no-print card space-y-3 p-6">
              <h2 className="font-bold text-slate-900">Actions</h2>
              {actions.map((s) => (
                <button key={s} onClick={() => move(s)} disabled={!!busy} className={`w-full ${s === 'Cancelled' ? 'btn-danger' : 'btn-primary'}`}>{busy === s && <Spinner />}{s === 'Cancelled' && user.role === 'customer' ? t('Cancel booking') : ACTION_LABEL[s]}</button>
              ))}
            </div>
          )}

          <div className="print-area card p-6">
            <div className="flex items-center justify-between"><Logo /><span className="text-xs font-bold text-slate-400">{t('Receipt')}</span></div>
            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">{t('Tracking ID')}</dt><dd className="font-mono font-bold">{b.trackingId}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">{t('Services')}</dt><dd className="text-end font-semibold">{b.serviceName}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">{t('Date')}</dt><dd className="font-semibold">{fmtDay(b.scheduledDate)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">{t('Provider')}</dt><dd className="font-semibold">{b.providerUser.name}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Paid with</dt><dd className="font-semibold">{t('Sahulat Wallet')}</dd></div>
              {payment && <div className="flex justify-between"><dt className="text-slate-500">Paid on</dt><dd className="font-semibold">{fmtDateTime(payment.createdAt)}</dd></div>}
              {refund && <div className="flex justify-between text-rose-600"><dt>Refunded</dt><dd className="font-semibold">{money(refund.amount)}</dd></div>}
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-3 text-base"><dt className="font-bold">Total</dt><dd className="font-extrabold text-brand-800">{money(b.price)}</dd></div>
            </dl>
            <div className="mt-5 flex items-center justify-between gap-4 border-t border-dashed border-slate-300 pt-5">
              <p className="text-xs text-slate-500">{t('Scan to track this booking')}</p>
              <QRCodeSVG value={trackUrl} size={88} />
            </div>
            <button onClick={() => window.print()} className="btn-outline no-print mt-5 w-full"><Printer className="h-4 w-4" />{t('Print receipt')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
