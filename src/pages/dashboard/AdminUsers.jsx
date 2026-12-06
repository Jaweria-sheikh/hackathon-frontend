import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import api, { errMsg } from '../../api/axios';
import { fmtDateTime, money } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LangContext';
import { EmptyState, PageLoader } from '../../components/ui';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const { t } = useLang();
  const [users, setUsers] = useState(null);
  const [role, setRole] = useState('');
  const [q, setQ] = useState('');

  const load = () => api.get('/admin/users', { params: { role, q } }).then((r) => setUsers(r.data.users)).catch(() => setUsers([]));
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [role, q]);

  const toggle = async (u) => {
    try { await api.patch(`/admin/users/${u._id}/toggle`); toast.success(u.isActive ? 'Account disabled' : 'Account enabled'); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">{t('Users')}</h1>
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-52 flex-1"><Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" /><input className="input ps-9" placeholder="Search name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input !w-auto" value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option><option value="customer">{t('Customer')}</option><option value="provider">{t('Provider')}</option><option value="admin">{t('Admin')}</option></select>
      </div>
      {users === null ? <PageLoader /> : users.length === 0 ? <EmptyState title="No users found" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-slate-50 text-start text-xs text-slate-500"><tr>{['Name', 'Role', 'Phone', 'Wallet', 'Joined', ''].map((h) => <th key={h} className="px-4 py-3 text-start font-semibold">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id} className={u.isActive ? '' : 'opacity-50'}>
                  <td className="px-4 py-3"><p className="font-semibold text-slate-800">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></td>
                  <td className="px-4 py-3 capitalize">{u.role}</td><td className="px-4 py-3">{u.phone}</td><td className="px-4 py-3 font-semibold">{money(u.walletBalance)}</td>
                  <td className="px-4 py-3 text-slate-500">{fmtDateTime(u.createdAt)}</td>
                  <td className="px-4 py-3 text-end">{u._id !== me._id && <button onClick={() => toggle(u)} className={u.isActive ? 'btn-danger !px-3 !py-1.5' : 'btn-outline !px-3 !py-1.5'}>{u.isActive ? 'Disable' : 'Enable'}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
