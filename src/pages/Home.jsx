import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HeartPulse, Home as HomeIcon, Languages, MapPinned, ShieldCheck, Wallet } from 'lucide-react';
import api from '../api/axios';
import { useLang } from '../context/LangContext';
import ServiceCard from '../components/ServiceCard';

export default function Home() {
  const { t, lang } = useLang();
  const [services, setServices] = useState([]);
  useEffect(() => { api.get('/services').then((r) => setServices(r.data.services.slice(0, 8))).catch(() => {}); }, []);

  const steps = [
    ['Pick a service', 'Home repairs, cleaning, doctors, nurses and more.'],
    ['Choose your professional', 'See verified providers in your city and pick a time that suits you.'],
    ['Track and pay securely', 'Pay from your Sahulat Wallet and follow every step live.'],
  ];
  const perks = [
    [ShieldCheck, 'Verified providers', 'Every provider is checked by our team before taking jobs.'],
    [Wallet, 'Sahulat Wallet', 'Pay in one tap. Cancelled bookings are refunded instantly.'],
    [MapPinned, 'Live tracking', 'Share your tracking ID or QR code with family.'],
    [Languages, 'Urdu and English', 'Switch language anytime from the top bar.'],
  ];

  return (
    <>
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="hero-pattern absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{t('One App for Everyday Services')}</h1>
            <p className="mt-5 max-w-xl text-lg text-brand-100/90">{t('Book trusted home and healthcare professionals across Pakistan — verified, tracked and paid securely with Sahulat Wallet.')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/services" className="btn-gold">{t('Browse services')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
              <Link to="/register" className="inline-flex items-center rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">{t('Become a provider')}</Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-brand-100/80">
              {['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad'].map((c) => <span key={c} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-marigold-400" />{c}</span>)}
            </div>
          </div>

          <div className="drift mx-auto w-full max-w-sm" dir="ltr">
            <div className="rounded-3xl bg-white p-5 text-slate-800 shadow-2xl ring-1 ring-black/5">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold">SH-2026-0001</span>
                <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800">On the way</span>
              </div>
              <p className="mt-3 text-lg font-extrabold">AC Repair &amp; Service</p>
              <p className="text-sm text-slate-500">DHA, Karachi · Today, 4:30 PM</p>
              <ul className="mt-5 space-y-3 border-s-2 border-brand-100 ps-4 text-sm">
                {[['Booking placed and paid', true], ['Provider accepted', true], ['Provider is on the way', true], ['Work in progress', false]].map(([s, done]) => (
                  <li key={s} className={`relative ${done ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>
                    <span className={`absolute -start-[1.4rem] top-1 h-2.5 w-2.5 rounded-full ${done ? 'bg-brand-600' : 'bg-slate-300'}`} />{s}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-sm">
                <span className="font-semibold text-brand-800">Paid with Sahulat Wallet</span><b className="text-brand-900">Rs. 2,500</b>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14">
        <div className="grid gap-4 sm:grid-cols-2">
          {[['home', HomeIcon, 'Home services', 'AC, plumbing, electrical, cleaning, painting and carpentry.', 'bg-brand-50 text-brand-700'], ['healthcare', HeartPulse, 'Healthcare', 'Doctors, nurses, physiotherapy, lab tests and elderly care at home.', 'bg-rose-50 text-rose-600']].map(([k, Icon, title, text, tone]) => (
            <Link key={k} to="/services" className="card flex items-center gap-5 p-6 transition hover:border-brand-300 hover:shadow-lg">
              <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-8 w-8" /></span>
              <div><h3 className="text-xl font-extrabold text-slate-900">{t(title)}</h3><p className="mt-1 text-sm text-slate-500">{text}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t('Popular services')}</h2>
          <Link to="/services" className="text-sm font-semibold text-brand-700">{t('View all')}</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{services.map((s) => <ServiceCard key={s._id} service={s} />)}</div>
        {services.length === 0 && <p className="rounded-2xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">Services will appear here once the database is seeded (run <code className="font-mono">npm run seed</code> in the backend).</p>}
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20">
        <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{t('How it works')}</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-800 font-bold text-marigold-400">{lang === 'ur' ? ['١', '٢', '٣'][i] : i + 1}</span>
              <div><h3 className="font-bold text-slate-900">{t(title)}</h3><p className="mt-1 text-sm text-slate-500">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20">
        <div className="grid gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {perks.map(([Icon, title, text]) => (
            <div key={title} className="bg-white p-6"><Icon className="h-7 w-7 text-brand-700" /><h3 className="mt-3 font-bold text-slate-900">{t(title)}</h3><p className="mt-1 text-sm text-slate-500">{text}</p></div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20">
        <div className="hero-bg relative overflow-hidden rounded-3xl px-8 py-12 text-white sm:px-14">
          <div className="hero-pattern absolute inset-0" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl"><h2 className="text-2xl font-extrabold sm:text-3xl">Do you have a skill? Get booked in your area.</h2><p className="mt-2 text-brand-100/90">Apply once, get verified, and receive bookings straight to your dashboard.</p></div>
            <Link to="/register" className="btn-gold">{t('Become a provider')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
