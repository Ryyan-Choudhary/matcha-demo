import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Field, { focusFirstError } from '../components/Field';
import { CheckIcon } from '../components/Icons';
import { SeatingPlan } from '../components/Illustrations';
import { track } from '../lib/analytics';
import { ApiError, postJSON } from '../lib/api';
import { bookingSlots, formatTime, HOURS, parseDate, toDateValue } from '../lib/hours';

type Seating = 'counter' | 'tearoom';
type Booking = { code: string; date: string; time: string; party_size: number; seating: Seating };

const LIMITS: Record<Seating, [number, number]> = { counter: [1, 8], tearoom: [2, 6] };
const ORDER = ['seating', 'party_size', 'date', 'time', 'name', 'email', 'notes'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const longDate = (value: string) =>
  parseDate(value).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });

export default function Reservations() {
  const today = new Date();
  const max = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 60);

  const [seating, setSeating] = useState<Seating>('counter');
  const [party, setParty] = useState(2);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const confirmRef = useRef<HTMLHeadingElement>(null);

  const slots = useMemo(() => (date ? bookingSlots(parseDate(date)) : []), [date]);
  const closedDay = date !== '' && HOURS[parseDate(date).getDay()].open === null;
  const [low, high] = LIMITS[seating];

  useEffect(() => {
    if (time && !slots.includes(time)) setTime('');
  }, [slots, time]);

  useEffect(() => {
    if (party < low) setParty(low);
    if (party > high) setParty(high);
  }, [seating, party, low, high]);

  useEffect(() => {
    if (booking) confirmRef.current?.focus();
  }, [booking]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!date) e.date = 'Choose a date.';
    else if (closedDay) e.date = "We're closed on Mondays. Choose another day.";
    else if (slots.length === 0) e.date = 'There are no times left on this day. Choose another day.';
    if (!e.date && !time) e.time = 'Choose a time.';
    if (!name.trim()) e.name = 'Enter your name.';
    if (!EMAIL.test(email.trim())) e.email = 'Enter an email address like name@example.com.';
    return e;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setFormError('');
    if (Object.keys(e).length) return focusFirstError(e, ORDER);

    setSending(true);
    try {
      const result = await postJSON<Booking>('/api/reservations/', {
        seating, party_size: party, date, time, name: name.trim(), email: email.trim(), notes: notes.trim(),
      });
      // Only booking details go to Analytics, never the guest's name or email.
      track('reserve_table', {
        seating,
        party_size: party,
        booking_day: parseDate(date).toLocaleDateString('en-US', { weekday: 'long' }),
        days_ahead: Math.round((parseDate(date).getTime() - parseDate(toDateValue(new Date())).getTime()) / 86400000),
      });
      setBooking(result);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrors(apiErr.fields ?? {});
      setFormError(apiErr.message);
      if (apiErr.fields) focusFirstError(apiErr.fields, ORDER);
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setBooking(null);
    setDate('');
    setTime('');
    setNotes('');
  };

  return (
    <>
      <header className="page-head wrap">
        <h1>Book a table</h1>
        <p className="lede">Walk-ins are welcome at the counter. Book ahead for the tea room or for a group.</p>
      </header>

      <div className="wrap reserve-grid">
        {booking ? (
          <section className="confirm" aria-labelledby="confirm-h">
            <h2 id="confirm-h" ref={confirmRef} tabIndex={-1}>
              <CheckIcon size={26} /> You're booked
            </h2>
            <p className="confirm-main">
              {booking.seating === 'tearoom' ? 'The tea room' : 'The counter'} for {booking.party_size}, on{' '}
              {longDate(booking.date)} at {formatTime(booking.time)}.
            </p>
            <p>
              Your booking number is <strong>{booking.code}</strong>. We hold the table for 15 minutes after your time.
            </p>
            <button type="button" className="btn btn-ghost" onClick={reset}>Make another booking</button>
          </section>
        ) : (
          <form className="form" onSubmit={submit} noValidate>
            {formError && (
              <p className="form-error" role="alert">{formError}</p>
            )}

            <fieldset className="choices">
              <legend>Where would you like to sit?</legend>
              {(['counter', 'tearoom'] as Seating[]).map((s) => (
                <label key={s} className="choice">
                  <input
                    type="radio"
                    name="seating"
                    id={s === 'counter' ? 'seating' : undefined}
                    value={s}
                    checked={seating === s}
                    onChange={() => setSeating(s)}
                  />
                  <span>
                    <strong>{s === 'counter' ? 'At the counter' : 'Tea room'}</strong>
                    <span className="hint">
                      {s === 'counter' ? 'Watch your tea being whisked. 1 to 8 people.' : 'A private low table for 2 to 6 people, 90 minutes.'}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="form-grid">
              <Field id="party_size" label="Number of people" error={errors.party_size}>
                {(desc, invalid) => (
                  <select id="party_size" value={party} onChange={(e) => setParty(Number(e.target.value))} aria-describedby={desc} aria-invalid={invalid}>
                    {Array.from({ length: high - low + 1 }, (_, i) => low + i).map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'person' : 'people'}</option>
                    ))}
                  </select>
                )}
              </Field>

              <Field id="date" label="Date" hint="Closed on Mondays." error={errors.date}>
                {(desc, invalid) => (
                  <input
                    id="date"
                    type="date"
                    value={date}
                    min={toDateValue(today)}
                    max={toDateValue(max)}
                    onChange={(e) => setDate(e.target.value)}
                    aria-describedby={desc}
                    aria-invalid={invalid}
                  />
                )}
              </Field>

              <Field
                id="time"
                label="Time"
                hint={!date ? 'Choose a date first.' : closedDay ? 'No times on Mondays.' : undefined}
                error={errors.time}
              >
                {(desc, invalid) => (
                  <select
                    id="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    disabled={!date || slots.length === 0}
                    aria-describedby={desc}
                    aria-invalid={invalid}
                  >
                    <option value="">Choose a time</option>
                    {slots.map((s) => (
                      <option key={s} value={s}>{formatTime(s)}</option>
                    ))}
                  </select>
                )}
              </Field>

              <Field id="name" label="Name" error={errors.name}>
                {(desc, invalid) => (
                  <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-describedby={desc} aria-invalid={invalid} />
                )}
              </Field>

              <Field id="email" label="Email" hint="We only use this to contact you about this booking." error={errors.email} full>
                {(desc, invalid) => (
                  <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby={desc} aria-invalid={invalid} />
                )}
              </Field>

              <Field id="notes" label="Anything we should know? (optional)" error={errors.notes} full>
                {(desc, invalid) => (
                  <textarea id="notes" rows={3} maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} aria-describedby={desc} aria-invalid={invalid} />
                )}
              </Field>
            </div>

            <button type="submit" className="btn btn-primary" disabled={sending}>
              {sending ? 'Booking your table…' : 'Book table'}
            </button>
          </form>
        )}

        <div className="reserve-side">
        <figure className="plan-card">
          <SeatingPlan seating={booking?.seating ?? seating} party={booking?.party_size ?? party} />
          <figcaption className="muted small">
            {(booking?.seating ?? seating) === 'tearoom' ? 'The tea room seats 2 to 6 around one low table.' : 'The counter has 8 stools facing the whisking station.'}
          </figcaption>
        </figure>
        <aside className="info-panel" aria-label="Booking details">
          <h2>Good to know</h2>
          <dl>
            <div>
              <dt>Tea room</dt>
              <dd>90 minutes. A tasting flight is the best way to spend it.</dd>
            </div>
            <div>
              <dt>Running late</dt>
              <dd>We hold your table for 15 minutes.</dd>
            </div>
            <div>
              <dt>Changes</dt>
              <dd>Reply to your confirmation, or call the bar.</dd>
            </div>
            <div>
              <dt>Members</dt>
              <dd>Weekly and Daily members can book up to 30 days ahead.</dd>
            </div>
          </dl>
        </aside>
        </div>
      </div>
    </>
  );
}
