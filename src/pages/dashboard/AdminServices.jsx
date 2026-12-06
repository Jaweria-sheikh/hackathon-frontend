import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus } from 'lucide-react';
import api, { errMsg } from '../../api/axios';
import { ICONS, money } from '../../constants';
import { useLang } from '../../context/LangContext';
import { Field, PageLoader, Spinner } from '../../components/ui';

const BLANK = { name: '', nameUr: '', category: 'home', description: '', price: 1000, icon: 'wrench', isActive: true };

export default function AdminServices() {
  const { t } = useLang();
  const [list, setList] = useState(null);
  const [form, setForm] = useState(null); // null = form closed
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/services/all').then((r) => setList(r.data.services));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || form.description.trim().length < 10) return toast.error('Add a name and a description (10+ characters)');
    setBusy(true);
    const body = { name: form.name, nameUr: form.nameUr, category: form.category, description: form.description, price: Number(form.price), icon: form.icon, isActive: form.isActive };
    try {
      form._id ? await api.put(`/services/${form._id}`, body) : await api.post('/services', body);
      toast.success('Service saved'); setForm(null); load();
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!list) return <PageLoader />;
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold text-slate-900">{t('Services')}</h1><button className="btn-primary" onClick={() => setForm(BLANK)}><Plus className="h-4 w-4" />Add service</button></div>

      {form && (
        <form onSubmit={save} className="card space-y-4 p-6" noValidate>
          <h2 className="font-bold text-slate-900">{form._id ? 'Edit service' : 'New service'}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name (English)"><input className="input" value={form.name} onChange={set('name')} /></Field>
            <Field label="Name (Urdu)"><input className="input" dir="rtl" value={form.nameUr} onChange={set('nameUr')} /></Field>
            <Field label="Category"><select className="input" value={form.category} onChange={set('category')}><option value="home">Home services</option><option value="healthcare">Healthcare</option></select></Field>
            <Field label="Price (Rs.)"><input type="number" min="100" className="input" value={form.price} onChange={set('price')} /></Field>
            <Field label="Icon"><select className="input" value={form.icon} onChange={set('icon')}>{Object.keys(ICONS).map((k) => <option key={k}>{k}</option>)}</select></Field>
            <Field label="Status"><select className="input" value={form.isActive ? '1' : '0'} onChange={(e) => setForm({ ...form, isActive: e.target.value === '1' })}><option value="1">Active (visible to customers)</option><option value="0">Hidden</option></select></Field>
          </div>
          <Field label="Description"><textarea rows={2} maxLength={300} className="input" value={form.description} onChange={set('description')} /></Field>
          <div className="flex gap-2"><button className="btn-primary" disabled={busy}>{busy && <Spinner />}Save</button><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => {
          const Icon = ICONS[s.icon] || ICONS.wrench;
          return (
            <div key={s._id} className={`card flex items-start gap-3 p-4 ${s.isActive ? '' : 'opacity-60'}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><p className="truncate font-bold text-slate-900">{s.name}</p><p className="text-xs capitalize text-slate-500">{s.category} · {money(s.price)}{!s.isActive && ' · hidden'}</p></div>
              <button onClick={() => setForm(s)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-700" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
