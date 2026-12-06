import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { errMsg } from '../api/axios';
import { isEmail } from '../constants';
import { Field, Spinner, Logo } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(f.email)) return toast.error('Enter a valid email address');
    if (!f.password) return toast.error('Enter your password');
    setBusy(true);
    try { await login(f); toast.success('Welcome back'); navigate(from || '/dashboard', { replace: true }); }
    catch (err) { toast.error(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto grid min-h-[75vh] max-w-5xl items-center gap-10 px-4 py-12 md:grid-cols-2">
      <div className="hero-bg relative hidden overflow-hidden rounded-3xl p-10 text-white md:block">
        <div className="hero-pattern absolute inset-0" />
        <div className="relative"><Logo light /><h2 className="mt-10 text-3xl font-extrabold leading-snug">{t('One App for Everyday Services')}</h2><p className="mt-3 text-brand-100/90">Your bookings, wallet and notifications are waiting.</p></div>
      </div>
      <form onSubmit={submit} className="card space-y-5 p-8" noValidate>
        <h1 className="text-2xl font-extrabold text-slate-900">{t('Log in to your account')}</h1>
        <Field label={t('Email')}><input type="email" className="input" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label={t('Password')}><input type="password" className="input" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />}{t('Log in')}</button>
        <p className="text-center text-sm text-slate-500">New to Sahulat? <Link to="/register" className="font-semibold text-brand-700">{t('Sign up')}</Link></p>
      </form>
    </div>
  );
}
