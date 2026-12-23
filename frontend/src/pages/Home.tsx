import { Link } from 'react-router-dom';
import Bowl from '../components/Bowl';
import { ClockIcon, PinIcon } from '../components/Icons';
import { money, useApi, type MenuItem } from '../lib/api';
import { formatTime, HOURS, openStatus } from '../lib/hours';

function TeaRoomPlan() {
  // Six cushions around a low table.
  const seats = [
    [60, 40], [130, 40], [200, 40],
    [60, 180], [130, 180], [200, 180],
  ];
  return (
    <svg className="plan" viewBox="0 0 260 220" role="img" aria-label="Tea room plan: six cushions around one low table">
      <rect x="30" y="78" width="200" height="64" rx="6" fill="#5C7A2E" />
      <rect x="42" y="90" width="176" height="40" rx="3" fill="none" stroke="#8BA64A" strokeWidth="1.5" opacity="0.7" />
      {seats.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 22} y={y - 18} width="44" height="36" rx="10" fill="#DCE6BF" />
      ))}
    </svg>
  );
}

export default function Home() {
  const { data } = useApi<{ items: MenuItem[] }>('/api/menu/');
  const featured = data?.items.filter((i) => i.featured) ?? [];
  const status = openStatus();
  const todayIndex = new Date().getDay();

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Matcha, whisked to order.</h1>
            <p className="hero-lede">
              Ceremonial bowls, lattes and sweets at a small tea bar. Sit at the counter, book the tea room, or order ahead
              and pick up.
            </p>
            <div className="hero-actions">
              <Link to="/menu" className="btn btn-primary">See the menu</Link>
              <Link to="/reservations" className="btn btn-ghost">Book a table</Link>
            </div>
            <p className="open-now">
              <span className={status.open ? 'dot dot-open' : 'dot'} aria-hidden="true" />
              {status.text}
            </p>
          </div>
          <div className="hero-art">
            <Bowl />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="start-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="start-h">Start with one of these</h2>
            <Link to="/menu" className="text-link">Full menu</Link>
          </div>
          <ul className="featured">
            {(featured.length ? featured : [null, null, null]).map((item, i) =>
              item ? (
                <li key={item.id}>
                  <h3>{item.name}</h3>
                  <p className="featured-price">{money(item.price)}</p>
                  <p className="muted">{item.description}</p>
                </li>
              ) : (
                <li key={i} className="skeleton" aria-hidden="true" />
              ),
            )}
          </ul>
        </div>
      </section>

      <section className="tearoom" aria-labelledby="tearoom-h">
        <div className="wrap tearoom-grid">
          <div>
            <h2 id="tearoom-h">Sit in the tea room</h2>
            <p>
              Six cushions around a low table, booked in 90-minute slots. Good for a slow bowl, a tasting flight, or a small
              birthday.
            </p>
            <Link to="/reservations" className="btn btn-light">Book the tea room</Link>
          </div>
          <TeaRoomPlan />
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div className="split-deals">
            <h2>Deals this week</h2>
            <p>A weekday morning set, two lattes for one price, and a winter pairing that ends in February.</p>
            <Link to="/deals" className="text-link">See the deals</Link>
          </div>
          <div className="split-members">
            <h2>Come often? Join.</h2>
            <p>Collect stamps for free, or get one drink a week for $18 a month.</p>
            <Link to="/memberships" className="text-link">Compare memberships</Link>
          </div>
        </div>
      </section>

      <section className="section visit" aria-labelledby="visit-h">
        <div className="wrap visit-grid">
          <div>
            <h2 id="visit-h">Find us</h2>
            <p className="visit-line">
              <PinIcon /> 48 Elm Street, next to the flower market
            </p>
            <p className="visit-line">
              <ClockIcon /> {status.text}
            </p>
          </div>
          <table className="hours">
            <caption className="sr-only">Opening hours</caption>
            <tbody>
              {[2, 3, 4, 5, 6, 0, 1].map((d) => {
                const h = HOURS[d];
                const today = d === todayIndex;
                return (
                  <tr key={h.day} className={today ? 'today' : undefined}>
                    <th scope="row">
                      {h.day}
                      {today && <span className="today-tag">Today</span>}
                    </th>
                    <td>{h.open && h.close ? `${formatTime(h.open)} to ${formatTime(h.close)}` : 'Closed'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
