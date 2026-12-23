import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="wrap page-narrow">
      <header className="page-head">
        <h1>This page doesn’t exist</h1>
        <p className="lede">The link may be old. The menu and bookings are still here.</p>
      </header>
      <div className="hero-actions">
        <Link to="/menu" className="btn btn-primary">See the menu</Link>
        <Link to="/" className="btn btn-ghost">Go to the home page</Link>
      </div>
    </div>
  );
}
