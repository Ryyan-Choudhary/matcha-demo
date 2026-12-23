import { Link } from 'react-router-dom';
import { formatTime, HOURS } from '../lib/hours';
import { BowlMark } from './Icons';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand">
            <BowlMark size={28} /> Chasen Matcha Bar
          </p>
          <p className="muted-light">
            48 Elm Street
            <br />
            Counter, tea room and pickup
          </p>
        </div>
        <div>
          <h2 className="footer-h">Hours</h2>
          <dl className="footer-hours">
            <div>
              <dt>Tuesday to Friday</dt>
              <dd>
                {formatTime(HOURS[2].open!)} to {formatTime(HOURS[2].close!)}
              </dd>
            </div>
            <div>
              <dt>Saturday and Sunday</dt>
              <dd>
                {formatTime(HOURS[6].open!)} to {formatTime(HOURS[6].close!)}
              </dd>
            </div>
            <div>
              <dt>Monday</dt>
              <dd>Closed</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2 className="footer-h">Visit</h2>
          <ul className="footer-links">
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/deals">Deals</Link></li>
            <li><Link to="/reservations">Book a table</Link></li>
            <li><Link to="/memberships">Memberships</Link></li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-note">
        <p>This is a demo store for a Google Analytics walkthrough. Orders, bookings and memberships aren't real.</p>
      </div>
    </footer>
  );
}
