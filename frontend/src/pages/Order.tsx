import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Field from '../components/Field';
import { CheckIcon, MinusIcon, PlusIcon } from '../components/Icons';
import { track } from '../lib/analytics';
import { ApiError, money, postJSON } from '../lib/api';
import { toGaItem, useCart } from '../lib/cart';

type Placed = { code: string; total: number; lines: { id: string; name: string; price: number; qty: number }[] };

const PICKUP = [
  { id: 'asap', label: 'As soon as it’s ready, about 10 minutes' },
  { id: '30min', label: 'In 30 minutes' },
  { id: '60min', label: 'In an hour' },
];

export default function Order() {
  const { lines, total, count, setQty, clear } = useCart();
  const [pickup, setPickup] = useState('asap');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [placed, setPlaced] = useState<Placed | null>(null);
  const started = useRef(false);
  const doneHead = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (started.current || lines.length === 0) return;
    started.current = true;
    track('begin_checkout', { currency: 'USD', value: total, items: lines.map((l) => toGaItem(l, l.qty)) });
  }, [lines, total]);

  useEffect(() => {
    if (placed) doneHead.current?.focus();
  }, [placed]);

  const change = (id: string, qty: number) => {
    const line = lines.find((l) => l.id === id);
    if (line && qty < line.qty) {
      track('remove_from_cart', { currency: 'USD', value: line.price * (line.qty - qty), items: [toGaItem(line, line.qty - qty)] });
    }
    setQty(id, qty);
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!name.trim()) {
      setErrors({ name: 'Enter the name we should call out.' });
      document.getElementById('name')?.focus();
      return;
    }
    setErrors({});
    setFormError('');
    setSending(true);
    try {
      const result = await postJSON<Placed>('/api/orders/', {
        name: name.trim(),
        pickup,
        lines: lines.map((l) => ({ id: l.id, qty: l.qty })),
      });
      track('purchase', {
        transaction_id: result.code,
        currency: 'USD',
        value: result.total,
        items: lines.map((l) => toGaItem(l, l.qty)),
      });
      setPlaced(result);
      clear();
    } catch (err) {
      const apiErr = err as ApiError;
      setErrors(apiErr.fields ?? {});
      setFormError(apiErr.message);
    } finally {
      setSending(false);
    }
  };

  if (placed) {
    return (
      <div className="wrap page-narrow">
        <section className="confirm" aria-labelledby="placed-h">
          <h1 id="placed-h" ref={doneHead} tabIndex={-1}>
            <CheckIcon size={30} /> Order {placed.code} is in
          </h1>
          <p className="confirm-main">
            {PICKUP.find((p) => p.id === pickup)?.label}. Pick it up at the counter and pay there.
          </p>
          <ul className="receipt">
            {placed.lines.map((l) => (
              <li key={l.id}>
                <span>{l.qty} × {l.name}</span>
                <span>{money(l.price * l.qty)}</span>
              </li>
            ))}
            <li className="receipt-total">
              <span>Total</span>
              <span>{money(placed.total)}</span>
            </li>
          </ul>
          <Link to="/menu" className="btn btn-ghost">Back to the menu</Link>
        </section>
      </div>
    );
  }

  if (count === 0) {
    return (
      <div className="wrap page-narrow">
        <header className="page-head">
          <h1>Your order is empty</h1>
          <p className="lede">Add drinks or sweets from the menu, and they’ll show up here for pickup.</p>
        </header>
        <Link to="/menu" className="btn btn-primary">See the menu</Link>
      </div>
    );
  }

  return (
    <>
      <header className="page-head wrap">
        <h1>Your order</h1>
        <p className="lede">Order now, pay when you pick up.</p>
      </header>
      <div className="wrap order-grid">
        <ul className="order-lines" aria-label="Items in your order">
          {lines.map((l) => (
            <li key={l.id}>
              <div>
                <p className="order-name">{l.name}</p>
                <p className="muted small">{money(l.price)} each</p>
              </div>
              <div className="stepper" role="group" aria-label={`Quantity of ${l.name}`}>
                <button type="button" onClick={() => change(l.id, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${l.name}` : `One fewer ${l.name}`}>
                  <MinusIcon />
                </button>
                <span aria-live="polite">{l.qty}</span>
                <button type="button" onClick={() => change(l.id, l.qty + 1)} disabled={l.qty >= 20} aria-label={`One more ${l.name}`}>
                  <PlusIcon />
                </button>
              </div>
              <p className="order-sum">{money(l.price * l.qty)}</p>
            </li>
          ))}
        </ul>

        <form className="form summary" onSubmit={submit} noValidate>
          <h2>Pickup</h2>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <fieldset className="choices compact">
            <legend className="sr-only">Pickup time</legend>
            {PICKUP.map((p) => (
              <label key={p.id} className="choice">
                <input type="radio" name="pickup" value={p.id} checked={pickup === p.id} onChange={() => setPickup(p.id)} />
                <span>{p.label}</span>
              </label>
            ))}
          </fieldset>
          <Field id="name" label="Name for the order" hint="We call this out when it’s ready." error={errors.name}>
            {(desc, invalid) => (
              <input id="name" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} aria-describedby={desc} aria-invalid={invalid} />
            )}
          </Field>
          <p className="summary-total">
            <span>Total</span>
            <span>{money(total)}</span>
          </p>
          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? 'Placing your order…' : 'Place pickup order'}
          </button>
        </form>
      </div>
    </>
  );
}
