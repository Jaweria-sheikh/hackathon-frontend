import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UploadCloud } from 'lucide-react';
import api, { errMsg } from '../../api/axios';
import { CITIES } from '../../constants';
import { useLang } from '../../context/LangContext';
import { Field, PageLoader, Spinner } from '../../components/ui';

const MAX = 1.4 * 1024 * 1024;

export default function ProviderApply() {
  const { t, pick } = useLang();
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [existing, setExisting] = useState(undefined);
  const [f, setF] = useState({ category: 'home', profession: '', experienceYears: 1, city: 'Karachi', area: CITIES.Karachi[0], cnic: '', bio: '' });
  const [picked, setPicked] = useState([]);
  const [files, setFiles] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    Promise.all([api.get('/services'), api.get('/providers/me')]).then(([s, p]) => { setServices(s.data.services); setExisting(p.data.provider); });
  }, []);

  const pickFile = (key) => (e) => {
    const file = e.target.files[0];
    if (file && file.size > MAX) { e.target.value = ''; return toast.error('File is too large. Maximum 1.4 MB'); }
    setFiles({ ...files, [key]: file });
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = f.profession.trim().length < 2 ? 'Enter your profession, for example "AC technician"'
      : !/^\d{5}-\d{7}-\d$/.test(f.cnic) ? 'CNIC must look like 42101-1234567-1'
      : f.bio.trim().length < 20 ? 'Write at least 20 characters about your experience'
      : picked.length === 0 ? 'Select at least one service you offer'
      : !files.cnicFile ? 'Upload a photo or scan of your CNIC' : null;
    if (problem) return toast.error(problem);

    const body = new FormData();
    Object.entries(f).forEach(([k, v]) => body.append(k, v));
    body.append('services', JSON.stringify(picked));
    ['cnicFile', 'certificate', 'photo'].forEach((k) => files[k] && body.append(k, files[k]));
    setBusy(true);
    try { await api.post('/providers/apply', body); toast.success('Application submitted'); navigate('/dashboard'); }
    catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  if (existing === undefined) return <PageLoader />;
  if (existing && existing.status !== 'rejected') {
    return <div className="card p-8 text-center"><h1 className="text-xl font-extrabold">Your application is {existing.status}</h1><p className="mt-2 text-slate-500">{existing.status === 'pending' ? 'An admin will review it soon.' : 'You can already receive bookings.'}</p></div>;
  }
  const list = services.filter((s) => s.category === f.category);
  const fileBox = (key, label, required) => (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 p-4 transition hover:border-brand-500">
      <UploadCloud className="h-6 w-6 shrink-0 text-brand-600" />
      <span className="min-w-0 text-sm"><b className="block text-slate-800">{label}{required && ' *'}</b><span className="block truncate text-slate-500">{files[key]?.name || 'JPG, PNG or PDF, up to 1.4 MB'}</span></span>
      <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="hidden" onChange={pickFile(key)} />
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <h1 className="text-2xl font-extrabold text-slate-900">{t('Apply as provider')}</h1>
      {existing?.status === 'rejected' && <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700"><b>Previous application rejected:</b> {existing.rejectionReason}</p>}
      <div className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category"><select className="input" value={f.category} onChange={(e) => { setF({ ...f, category: e.target.value }); setPicked([]); }}><option value="home">{t('Home services')}</option><option value="healthcare">{t('Healthcare')}</option></select></Field>
          <Field label="Profession"><input className="input" placeholder="e.g. AC technician, Nurse" value={f.profession} onChange={set('profession')} /></Field>
          <Field label={t('City')}><select className="input" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value, area: CITIES[e.target.value][0] })}>{Object.keys(CITIES).map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label={t('Area')}><select className="input" value={f.area} onChange={set('area')}>{CITIES[f.city].map((a) => <option key={a}>{a}</option>)}</select></Field>
          <Field label="Years of experience"><input type="number" min="0" max="60" className="input" value={f.experienceYears} onChange={set('experienceYears')} /></Field>
          <Field label="CNIC number" hint="Format: 42101-1234567-1"><input className="input font-mono" value={f.cnic} onChange={set('cnic')} maxLength={15} /></Field>
        </div>
        <Field label="About you"><textarea rows={4} maxLength={500} className="input" value={f.bio} onChange={set('bio')} placeholder="Your skills, experience and the kind of jobs you do best" /></Field>
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">Services you offer</p>
          <div className="flex flex-wrap gap-2">{list.map((s) => <button type="button" key={s._id} onClick={() => setPicked(picked.includes(s._id) ? picked.filter((x) => x !== s._id) : [...picked, s._id])} className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${picked.includes(s._id) ? 'bg-brand-700 text-white ring-brand-700' : 'bg-white text-slate-600 ring-slate-200 hover:ring-brand-400'}`}>{pick(s.name, s.nameUr)}</button>)}</div>
        </div>
      </div>
      <div className="card space-y-3 p-6">
        <h2 className="font-bold text-slate-900">Documents</h2>
        {fileBox('cnicFile', 'CNIC (front)', true)}
        {fileBox('certificate', 'Certificate or licence')}
        {fileBox('photo', 'Your photo')}
      </div>
      <button className="btn-primary w-full sm:w-auto" disabled={busy}>{busy && <Spinner />}Submit application</button>
    </form>
  );
}
