import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { errMsg } from '../api/axios';
import { isEmail, isPkPhone } from '../constants';
import { Field, Spinner } from '../components/ui';

export default function Register() {
  const { register } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', role: 'customer', inviteCode: '' });
  const [admin, setAdmin] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const problem =
      f.name.trim().length < 2 ? 'Please enter your full name'
      : !isEmail(f.email) ? 'Enter a valid email address'
      : !isPkPhone(f.phone) ? 'Enter a valid mobile number like 0300-1234567'
      : f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password) ? 'Password needs 8+ characters with a letter and a number'
      : admin && !f.inviteCode ? 'Enter the admin invite code' : null;
    if (problem) return toast.error(problem);
    setBusy(true);
    try {
      const payload = { ...f, role: admin ? 'admin' : f.role, inviteCode: admin ? f.inviteCode : undefined };
      const user = await register(payload);
      toast.success('Account created');
      navigate(user.role === 'provider' ? '/provider/apply' : '/dashboard', { replace: true });
    } catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  const roleBtn = (role, Icon, label, hint) => (
    <button type="button" onClick={() => { setAdmin(false); setF({ ...f, role }); }} className={`flex-1 rounded-xl border-2 p-4 text-start transition ${!admin && f.role === role ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-slate-300'}`}>
      <Icon className="h-5 w-5 text-brand-700" /><p className="mt-2 text-sm font-bold text-slate-900">{t(label)}</p><p className="text-xs text-slate-500">{hint}</p>
    </button>
  );

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <form onSubmit={submit} className="card space-y-5 p-8" noValidate>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('Create your account')}</h1>
        <div className="flex gap-3">
          {roleBtn('customer', User, 'I need services', 'Book and track services')}
          {roleBtn('provider', Briefcase, 'I offer services', 'Get bookings and earn')}
        </div>
        <Field label={t('Full name')}><input className="input" value={f.name} onChange={set('name')} autoComplete="name" /></Field>
        <Field label={t('Email')}><input type="email" className="input" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label={t('Phone')} hint="Example: 0300-1234567"><input className="input" value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" /></Field>
        <Field label={t('Password')} hint="At least 8 characters, with a letter and a number"><input type="password" className="input" value={f.password} onChange={set('password')} autoComplete="new-password" /></Field>
        {admin && <Field label="Admin invite code"><input className="input font-mono" value={f.inviteCode} onChange={set('inviteCode')} /></Field>}
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />}{t('Sign up')}</button>
        <div className="flex items-center justify-between text-sm">
          <p className="text-slate-500">Have an account? <Link to="/login" className="font-semibold text-brand-700">{t('Log in')}</Link></p>
          <button type="button" onClick={() => setAdmin(!admin)} className="text-xs font-semibold text-slate-400 hover:text-slate-600">{admin ? 'Cancel admin signup' : 'Have an admin invite code?'}</button>
        </div>
      </form>
    </div>
  );
}
