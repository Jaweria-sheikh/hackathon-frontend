import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import api from '../api/axios';
import { fmtDateTime } from '../constants';
import { useLang } from '../context/LangContext';

export default function NotificationBell() {
  const { t } = useLang();
  const [data, setData] = useState({ notifications: [], unreadCount: 0 });
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = useCallback(() => {
    if (document.hidden) return;
    api.get('/notifications').then((r) => setData(r.data)).catch(() => {});
  }, []);

  // Polling: ask the server for new notifications every 15 seconds
  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const openItem = async (n) => {
    if (!n.isRead) await api.patch(`/notifications/${n._id}/read`).catch(() => {});
    setOpen(false);
    load();
    if (n.booking) navigate(`/bookings/${n.booking}`);
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100" aria-label={t('Notifications')}>
        <Bell className="h-5 w-5" />
        {data.unreadCount > 0 && (
          <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">{data.unreadCount > 9 ? '9+' : data.unreadCount}</span>
        )}
      </button>
      {open && (
        <div className="absolute end-0 mt-2 w-80 max-w-[88vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <b className="text-sm">{t('Notifications')}</b>
            <Link to="/notifications" onClick={() => setOpen(false)} className="text-xs font-semibold text-brand-700">{t('View all')}</Link>
          </div>
          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {data.notifications.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-400">No notifications yet</li>}
            {data.notifications.slice(0, 8).map((n) => (
              <li key={n._id}>
                <button onClick={() => openItem(n)} className={`block w-full px-4 py-3 text-start transition hover:bg-slate-50 ${n.isRead ? '' : 'bg-brand-50/60'}`}>
                  <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{n.message}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{fmtDateTime(n.createdAt)}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
