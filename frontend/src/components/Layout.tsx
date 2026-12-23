import { useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { trackPageView } from '../lib/analytics';
import { useCart } from '../lib/cart';
import { money } from '../lib/api';
import Footer from './Footer';
import Header from './Header';

const TITLES: Record<string, string> = {
  '/': 'Chasen Matcha Bar',
  '/menu': 'Menu | Chasen Matcha Bar',
  '/deals': 'Deals | Chasen Matcha Bar',
  '/reservations': 'Book a table | Chasen Matcha Bar',
  '/memberships': 'Memberships | Chasen Matcha Bar',
  '/order': 'Your order | Chasen Matcha Bar',
};

function RouteTracker() {
  const { pathname, search } = useLocation();
  const last = useRef('');
  const firstLoad = useRef(true);

  useEffect(() => {
    const title = TITLES[pathname] ?? 'Page not found | Chasen Matcha Bar';
    document.title = title;
    window.scrollTo(0, 0);
    // StrictMode runs effects twice in development, so skip repeats of the same page.
    if (last.current === pathname + search) return;
    last.current = pathname + search;
    // The Google tag sends the first page_view itself when it loads, so only
    // page changes inside the app are sent from here.
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    trackPageView(title);
  }, [pathname, search]);

  return null;
}

function OrderTray() {
  const { count, total } = useCart();
  const { pathname } = useLocation();
  if (count === 0 || pathname === '/order') return null;
  return (
    <>
      <div className="tray-spacer" aria-hidden="true" />
      <div className="tray">
        <div className="wrap tray-row">
          <p>
            <strong>Your order:</strong> {count} {count === 1 ? 'item' : 'items'}, {money(total)}
          </p>
          <Link to="/order" className="btn btn-light">
            Review order
          </Link>
        </div>
      </div>
    </>
  );
}

export default function Layout() {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <RouteTracker />
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <OrderTray />
    </>
  );
}
