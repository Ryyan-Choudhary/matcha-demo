import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Deals from './pages/Deals';
import Home from './pages/Home';
import Memberships from './pages/Memberships';
import Menu from './pages/Menu';
import NotFound from './pages/NotFound';
import Order from './pages/Order';
import Reservations from './pages/Reservations';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="deals" element={<Deals />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="memberships" element={<Memberships />} />
        <Route path="order" element={<Order />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
