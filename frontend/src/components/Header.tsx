import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../lib/cart';
import { BagIcon, BowlMark, CloseIcon, MenuIcon } from './Icons';

const LINKS = [
  { to: '/menu', label: 'Menu' },
  { to: '/deals', label: 'Deals' },
  { to: '/reservations', label: 'Reservations' },
  { to: '/memberships', label: 'Memberships' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  // Pop the count when an item is added, so the change is easy to notice.
  const previous = useRef(count);
  const [pops, setPops] = useState(0);
  useEffect(() => {
    if (count > previous.current) setPops((n) => n + 1);
    previous.current = count;
  }, [count]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Link to="/" className="brand">
          <BowlMark />
          <span className="brand-name">Chasen</span>
          <span className="brand-sub">Matcha Bar</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>

        <nav id="site-nav" className={open ? 'site-nav open' : 'site-nav'} aria-label="Main">
          <ul>
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <Link to="/order" className="bag">
          <BagIcon />
          <span className="sr-only">Your order, {count} {count === 1 ? 'item' : 'items'}</span>
          {count > 0 && (
            <span key={pops} className={pops ? 'bag-count pop' : 'bag-count'} aria-hidden="true">
              {count}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
