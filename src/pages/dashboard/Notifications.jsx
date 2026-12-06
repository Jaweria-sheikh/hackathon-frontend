import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import api from '../../api/axios';
import { fmtDateTime } from '../../constants';
import { useLang } from '../../context/LangContext';
import { EmptyState, PageLoader } from '../../components/ui';

export default function Notifications() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const load = () => api.get('/notifications').then((r) => setData(r.data));
  useEffect(() => { load(); const id = setInterval(() => !document.hidden && load(), 15000); return () => clearInterval(id); }, []);

  const open = async (n) => {
    if (!n.isRead) await api.patch(`/notifications/${n._id}/read`);
    if (n.booking) navigate(`/bookings/${n.booking}`); else load();
  };
  const readAll = async () => { await api.patch('/notifications/read-all'); load(); };

  if (!data) return <PageLoader />;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">{t('Notifications')} {data.unreadCount > 0 && <span className="ms-2 rounded-full bg-rose-600 px-2.5 py-0.5 align-middle text-xs font-bold text-white">{data.unreadCount}</span>}</h1>
        {data.unreadCount > 0 && <button onClick={readAll} className="btn-outline"><CheckCheck className="h-4 w-4" />{t('Mark all as read')}</button>}
      </div>
      {data.notifications.length === 0 ? <EmptyState title="You are all caught up" hint="Booking updates will appear here." /> : (
        <ul className="card divide-y divide-slate-100 overflow-hidden">
          {data.notifications.map((n) => (
            <li key={n._id}><button onClick={() => open(n)} className={`flex w-full items-start gap-3 p-4 text-start transition hover:bg-slate-50 ${n.isRead ? '' : 'bg-brand-50/60'}`}>
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${n.isRead ? 'bg-slate-100 text-slate-400' : 'bg-brand-100 text-brand-700'}`}><Bell className="h-4 w-4" /></span>
              <span className="min-w-0"><span className="block text-sm font-bold text-slate-800">{n.title}</span><span className="block text-sm text-slate-500">{n.message}</span><span className="mt-1 block text-xs text-slate-400">{fmtDateTime(n.createdAt)}</span></span>
            </button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
