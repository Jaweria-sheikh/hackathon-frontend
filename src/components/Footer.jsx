import { Link } from 'react-router-dom';
import { Logo } from './ui';
import { useLang } from '../context/LangContext';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="no-print mt-20 bg-brand-950 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm text-brand-200/80">{t('One App for Everyday Services')}. Verified home and healthcare professionals, one tap away.</p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-bold text-white">{t('Services')}</p>
          <ul className="space-y-2 text-brand-200/80">
            <li><Link to="/services" className="hover:text-white">{t('Home services')}</Link></li>
            <li><Link to="/services" className="hover:text-white">{t('Healthcare')}</Link></li>
            <li><Link to="/track" className="hover:text-white">{t('Track Booking')}</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-bold text-white">Sahulat</p>
          <ul className="space-y-2 text-brand-200/80">
            <li><Link to="/register" className="hover:text-white">{t('Become a provider')}</Link></li>
            <li><Link to="/login" className="hover:text-white">{t('Log in')}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-brand-200/60">© {new Date().getFullYear()} Sahulat. Made in Pakistan.</div>
    </footer>
  );
}
