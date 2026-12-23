import { useEffect, useRef, useState } from 'react';
import { track } from '../lib/analytics';
import { money, useApi, type MenuItem } from '../lib/api';
import { toGaItem, useCart } from '../lib/cart';
import { CheckIcon, PlusIcon } from '../components/Icons';
import { CategoryArt } from '../components/Illustrations';

const SECTIONS: { id: string; title: string; note: string }[] = [
  { id: 'ceremonial', title: 'Ceremonial bowls', note: 'Whisked by hand in front of you, in a bowl you hold with both hands.' },
  { id: 'lattes', title: 'Lattes', note: 'Made with oat milk unless you ask for another.' },
  { id: 'seasonal', title: 'Winter specials', note: 'Here until the end of February.' },
  { id: 'sweets', title: 'Sweets', note: 'Baked here each morning. Ask us about allergens.' },
  { id: 'retail', title: 'Take home', note: 'The tea and tools we use behind the bar.' },
];

export default function Menu() {
  const { data, error, retry } = useApi<{ items: MenuItem[] }>('/api/menu/');
  const { lines, add } = useCart();
  const [announce, setAnnounce] = useState('');
  const listed = useRef(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!data || listed.current) return;
    listed.current = true;
    track('view_item_list', {
      item_list_id: 'menu',
      item_list_name: 'Menu',
      items: data.items.map((i) => toGaItem(i)),
    });
  }, [data]);

  const addItem = (item: MenuItem) => {
    add({ id: item.id, name: item.name, price: item.price, category: item.category });
    track('add_to_cart', { currency: 'USD', value: item.price, items: [toGaItem(item)] });
    setAnnounce(`${item.name} added to your order.`);
    setJustAdded(item.id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(null), 1400);
  };

  const qtyOf = (id: string) => lines.find((l) => l.id === id)?.qty ?? 0;

  return (
    <>
      <header className="page-head wrap">
        <h1>Menu</h1>
        <p className="lede">Everything is made with ceremonial matcha from Uji. Order at the counter, or add drinks here and pick them up.</p>
      </header>

      <nav className="cat-nav" aria-label="Menu sections">
        <ul className="wrap">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
        </ul>
      </nav>

      <p className="sr-only" aria-live="polite">{announce}</p>

      <div className="wrap">
        {error && (
          <div className="notice" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-ghost btn-small" onClick={retry}>Try again</button>
          </div>
        )}

        {SECTIONS.map((s) => {
          const items = data?.items.filter((i) => i.category === s.id);
          return (
            <section key={s.id} id={s.id} className="menu-section" aria-labelledby={`${s.id}-h`}>
              <div className="menu-section-head">
                <CategoryArt id={s.id} />
                <div>
                  <h2 id={`${s.id}-h`}>{s.title}</h2>
                  <p className="muted">{s.note}</p>
                </div>
              </div>
              <ul className="menu-list">
                {items
                  ? items.map((item) => {
                      const qty = qtyOf(item.id);
                      return (
                        <li key={item.id} className="menu-item">
                          <div className="item-line">
                            <h3>{item.name}</h3>
                            <span className="leader" aria-hidden="true" />
                            <span className="price">{money(item.price)}</span>
                          </div>
                          <p className="item-desc">{item.description}</p>
                          {item.tags.length > 0 && (
                            <ul className="tags" aria-label="Details">
                              {item.tags.map((t) => (
                                <li key={t} className="tag">{t}</li>
                              ))}
                            </ul>
                          )}
                          <div className="item-action">
                            <button
                              type="button"
                              className={justAdded === item.id ? 'btn btn-ghost btn-small add-btn added' : 'btn btn-ghost btn-small add-btn'}
                              onClick={() => addItem(item)}
                              aria-label={`Add ${item.name} to your order`}
                            >
                              {justAdded === item.id ? (
                                <>
                                  <CheckIcon /> Added
                                </>
                              ) : (
                                <>
                                  <PlusIcon /> Add
                                </>
                              )}
                            </button>
                            {qty > 0 && <span className="in-order">{qty} in order</span>}
                          </div>
                        </li>
                      );
                    })
                  : [0, 1].map((n) => <li key={n} className="menu-item skeleton" aria-hidden="true" />)}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
