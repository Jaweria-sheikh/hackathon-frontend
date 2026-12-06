import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, Wallet, X, Languages } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { Logo } from './ui';
import NotificationBell from './NotificationBell';
import { money } from '../constants';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const linkCls = ({ isActive }) => `text-sm font-semibold transition ${isActive ? 'text-brand-700' : 'text-slate-600 hover:text-brand-700'}`;
  const doLogout = () => { logout(); setOpen(false); navigate('/'); };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link to="/"><Logo /></Link>

        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={linkCls}>{t('Home')}</NavLink>
          <NavLink to="/services" className={linkCls}>{t('Services')}</NavLink>
          <NavLink to="/track" className={linkCls}>{t('Track Booking')}</NavLink>
        </nav>

        <div className="flex items-center gap-1.5">
          <button onClick={() => setLang(lang === 'en' ? 'ur' : 'en')} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100" title="Language / زبان">
            <Languages className="h-4 w-4" />{lang === 'en' ? 'اردو' : 'English'}
          </button>
          {user ? (
            <>
              {user.role !== 'admin' && (
                <Link to="/wallet" className="hidden items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-sm font-bold text-brand-800 sm:flex"><Wallet className="h-4 w-4" />{money(user.walletBalance)}</Link>
              )}
              <NotificationBell />
              <Link to="/dashboard" className="btn-primary hidden !py-2 md:inline-flex"><LayoutDashboard className="h-4 w-4" />{t('Dashboard')}</Link>
              <button onClick={doLogout} className="hidden rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 md:block" title={t('Log out')}><LogOut className="h-5 w-5" /></button>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn-outline !py-2">{t('Log in')}</Link>
              <Link to="/register" className="btn-primary !py-2">{t('Sign up')}</Link>
            </div>
          )}
          <button onClick={() => setOpen(!open)} className="rounded-xl p-2 text-slate-600 md:hidden" aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>

      {open && (
        <div className="space-y-1 border-t border-slate-100 bg-white px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {[['/', 'Home'], ['/services', 'Services'], ['/track', 'Track Booking']].map(([to, label]) => (
            <Link key={to} to={to} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">{t(label)}</Link>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-700">{t('Dashboard')}</Link>
              <button onClick={doLogout} className="block w-full rounded-lg px-3 py-2.5 text-start text-sm font-semibold text-rose-600">{t('Log out')}</button>
            </>
          ) : (
            <div className="flex gap-2 pt-2"><Link to="/login" className="btn-outline flex-1">{t('Log in')}</Link><Link to="/register" className="btn-primary flex-1">{t('Sign up')}</Link></div>
          )}
        </div>
      )}
    </header>
  );
}
