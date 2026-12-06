import { NavLink, Outlet } from 'react-router-dom';
import { Bell, CalendarCheck, LayoutDashboard, ShieldCheck, Users, Wallet, Wrench, FilePlus2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

const LINKS = {
  customer: [
    ['/dashboard', 'Overview', LayoutDashboard],
    ['/bookings', 'My bookings', CalendarCheck],
    ['/wallet', 'Wallet', Wallet],
    ['/notifications', 'Notifications', Bell],
  ],
  provider: [
    ['/dashboard', 'Overview', LayoutDashboard],
    ['/bookings', 'Bookings', CalendarCheck],
    ['/provider/apply', 'Apply as provider', FilePlus2],
    ['/wallet', 'Wallet', Wallet],
    ['/notifications', 'Notifications', Bell],
  ],
  admin: [
    ['/dashboard', 'Overview', LayoutDashboard],
    ['/admin/providers', 'Providers', ShieldCheck],
    ['/bookings', 'Bookings', CalendarCheck],
    ['/admin/users', 'Users', Users],
    ['/admin/services', 'Services', Wrench],
    ['/notifications', 'Notifications', Bell],
  ],
};

export default function DashboardLayout() {
  const { user } = useAuth();
  const { t } = useLang();
  const navItems = LINKS[user?.role] || LINKS.customer;

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 overflow-x-hidden px-3 py-4 sm:gap-6 sm:px-6 sm:py-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-8">
      <aside className="no-print min-w-0">
        <div className="mb-3 hidden rounded-2xl border border-slate-200 bg-white px-3.5 py-3 shadow-sm lg:block">
          <p className="truncate font-bold text-slate-900">{user?.name}</p>
          <p className="text-xs capitalize text-slate-500">
            {user?.role ? t(user.role[0].toUpperCase() + user.role.slice(1)) : ''}
          </p>
        </div>

        <nav
          aria-label={t('Dashboard')}
          className="flex w-full max-w-full flex-wrap items-center gap-1.5 pb-1 sm:flex-nowrap sm:gap-2 sm:overflow-x-auto lg:flex-col lg:items-stretch lg:gap-1.5 lg:overflow-visible lg:pb-0"
        >
          {navItems.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `inline-flex max-w-full shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
                  isActive
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:text-brand-800 lg:bg-transparent lg:ring-0 lg:hover:bg-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{t(label)}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <section className="min-w-0 w-full max-w-full">
        <Outlet />
      </section>
    </div>
  );
}