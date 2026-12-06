import { Route, Routes } from 'react-router-dom';
import MainLayout from './components/MainLayout';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Services from './pages/Services';
import Track from './pages/Track';
import Login from './pages/Login';
import Register from './pages/Register';
import Book from './pages/Book';
import NotFound from './pages/NotFound';
import DashboardHome from './pages/dashboard/DashboardHome';
import Bookings from './pages/dashboard/Bookings';
import BookingDetails from './pages/dashboard/BookingDetails';
import Wallet from './pages/dashboard/Wallet';
import Notifications from './pages/dashboard/Notifications';
import ProviderApply from './pages/dashboard/ProviderApply';
import AdminProviders from './pages/dashboard/AdminProviders';
import AdminUsers from './pages/dashboard/AdminUsers';
import AdminServices from './pages/dashboard/AdminServices';

const only = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/track" element={<Track />} />
        <Route path="/track/:id" element={<Track />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/book/:id" element={only(['customer'], <Book />)} />

        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardHome />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/bookings/:id" element={<BookingDetails />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/wallet" element={only(['customer', 'provider'], <Wallet />)} />
          <Route path="/provider/apply" element={only(['provider'], <ProviderApply />)} />
          <Route path="/admin/providers" element={only(['admin'], <AdminProviders />)} />
          <Route path="/admin/users" element={only(['admin'], <AdminUsers />)} />
          <Route path="/admin/services" element={only(['admin'], <AdminServices />)} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
