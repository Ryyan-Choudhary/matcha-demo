import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClockIcon } from '../components/Icons';
import { track } from '../lib/analytics';
import { money, useApi, type Deal } from '../lib/api';
import { useCart } from '../lib/cart';

const promoItem = (d: Deal) => ({
  item_id: d.id,
  item_name: d.name,
  item_category: 'deal',
  price: d.price,
  promotion_id: d.id,
  promotion_name: d.name,
});

export default function Deals() {
  const { data, error, retry } = useApi<{ deals: Deal[] }>('/api/deals/');
  const { lines, add } = useCart();
  const [announce, setAnnounce] = useState('');
  const viewed = useRef(false);
  const [swing, setSwing] = useState<{ id: string; n: number } | null>(null);

  useEffect(() => {
    if (!data || viewed.current) return;
    viewed.current = true;
    track('view_promotion', { items: data.deals.map(promoItem) });
  }, [data]);

  const addDeal = (deal: Deal) => {
    track('select_promotion', { promotion_id: deal.id, promotion_name: deal.name, items: [promoItem(deal)] });
    add({ id: deal.id, name: deal.name, price: deal.price, category: 'deal' });
    track('add_to_cart', { currency: 'USD', value: deal.price, items: [{ ...promoItem(deal), quantity: 1 }] });
    setAnnounce(`${deal.name} added to your order.`);
    setSwing((s) => ({ id: deal.id, n: (s?.n ?? 0) + 1 }));
  };

  return (
    <>
      <header className="page-head wrap">
        <h1>Deals</h1>
        <p className="lede">Add a deal to a pickup order, or show this page at the counter.</p>
      </header>

      <p className="sr-only" aria-live="polite">{announce}</p>

      <div className="wrap deals-wrap">
        {error && (
          <div className="notice" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-ghost btn-small" onClick={retry}>Try again</button>
          </div>
        )}
        <ul className="deal-list">
          {(data?.deals ?? [null, null, null]).map((deal, i) => {
            if (!deal) return <li key={i} className="deal skeleton" aria-hidden="true" />;
            const inOrder = lines.some((l) => l.id === deal.id);
            return (
              <li key={deal.id} className="deal">
                <div key={swing?.id === deal.id ? swing.n : 0} className={swing?.id === deal.id ? 'deal-tag swing' : 'deal-tag'}>
                  <span className="deal-price">{money(deal.price)}</span>
                  <span className="deal-was">
                    <span className="sr-only">Usually </span>
                    <s>{money(deal.was)}</s>
                  </span>
                </div>
                <div className="deal-body">
                  <h2>{deal.name}</h2>
                  <p>{deal.includes}. {deal.description}</p>
                  <p className="deal-valid">
                    <ClockIcon /> {deal.valid}
                  </p>
                </div>
                <div className="deal-action">
                  <button type="button" className="btn btn-primary btn-small" onClick={() => addDeal(deal)}>
                    Add deal to order
                  </button>
                  {inOrder && <Link to="/order" className="text-link small">In your order</Link>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="muted fine">One deal per person per visit. Deals can't be combined with membership discounts.</p>
      </div>
    </>
  );
}
