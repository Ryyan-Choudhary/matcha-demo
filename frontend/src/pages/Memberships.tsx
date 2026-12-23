import { useEffect, useRef, useState, type FormEvent } from 'react';
import Field, { focusFirstError } from '../components/Field';
import { CheckIcon } from '../components/Icons';
import { StampCard } from '../components/Illustrations';
import { track } from '../lib/analytics';
import { ApiError, money, postJSON, useApi, type Tier } from '../lib/api';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Memberships() {
  const { data, error, retry } = useApi<{ tiers: Tier[] }>('/api/memberships/');
  const [tier, setTier] = useState<Tier['id'] | ''>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [joined, setJoined] = useState<{ code: string; tier: Tier['id'] } | null>(null);
  const formHead = useRef<HTMLHeadingElement>(null);
  const doneHead = useRef<HTMLHeadingElement>(null);

  const tiers = data?.tiers ?? [];
  const chosen = tiers.find((t) => t.id === tier);
  const perkRows = tiers[0] ? Object.keys(tiers[0].perks) : [];

  useEffect(() => {
    if (joined) doneHead.current?.focus();
  }, [joined]);

  const choose = (id: Tier['id']) => {
    setTier(id);
    setJoined(null);
    requestAnimationFrame(() => {
      formHead.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      formHead.current?.focus({ preventScroll: true });
    });
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (!tier) e.tier = 'Choose a membership.';
    if (!name.trim()) e.name = 'Enter your name.';
    if (!EMAIL.test(email.trim())) e.email = 'Enter an email address like name@example.com.';
    setErrors(e);
    setFormError('');
    if (Object.keys(e).length) return focusFirstError(e, ['tier', 'name', 'email']);

    setSending(true);
    try {
      const result = await postJSON<{ code: string; tier: Tier['id'] }>('/api/memberships/join/', {
        tier, name: name.trim(), email: email.trim(),
      });
      track('sign_up', { method: 'email', membership_tier: tier, value: chosen?.price ?? 0, currency: 'USD' });
      setJoined(result);
    } catch (err) {
      const apiErr = err as ApiError;
      setErrors(apiErr.fields ?? {});
      setFormError(apiErr.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <header className="page-head wrap with-art">
        <div>
          <h1>Memberships</h1>
          <p className="lede">Pay monthly, cancel any time. Your membership works at the counter and on pickup orders.</p>
        </div>
        <figure className="head-art">
          <StampCard />
          <figcaption className="muted small">Leaf is free: every tenth drink is on us.</figcaption>
        </figure>
      </header>

      <div className="wrap">
        {error && (
          <div className="notice" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-ghost btn-small" onClick={retry}>Try again</button>
          </div>
        )}

        <div className="tiers">
          {(tiers.length ? tiers : [null, null, null]).map((t, i) =>
            t ? (
              <section key={t.id} className={tier === t.id ? 'tier chosen' : 'tier'} aria-labelledby={`tier-${t.id}`}>
                <h2 id={`tier-${t.id}`}>{t.name}</h2>
                <p className="tier-price">
                  {t.price === 0 ? 'Free' : money(t.price).replace('.00', '')}
                  {t.price > 0 && <span> a month</span>}
                </p>
                <p className="muted">{t.summary}</p>
                <dl className="perks">
                  {perkRows.map((k) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{t.perks[k]}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className={t.id === 'weekly' ? 'btn btn-primary' : 'btn btn-ghost'} onClick={() => choose(t.id)}>
                  Join {t.name}
                </button>
              </section>
            ) : (
              <div key={i} className="tier skeleton" aria-hidden="true" />
            ),
          )}
        </div>

        <section className="join" aria-labelledby="join-h">
          {joined ? (
            <div className="confirm">
              <h2 id="join-h" ref={doneHead} tabIndex={-1}>
                <CheckIcon size={26} /> Welcome to {tiers.find((t) => t.id === joined.tier)?.name}
              </h2>
              <p>
                Your member number is <strong>{joined.code}</strong>. Give your name at the counter and we'll find you.
              </p>
            </div>
          ) : (
            <>
              <h2 id="join-h" ref={formHead} tabIndex={-1}>
                {chosen ? `Join ${chosen.name}` : 'Join'}
              </h2>
              <form className="form" onSubmit={submit} noValidate>
                {formError && <p className="form-error" role="alert">{formError}</p>}
                <div className="form-grid">
                  <Field id="tier" label="Membership" error={errors.tier}>
                    {(desc, invalid) => (
                      <select id="tier" value={tier} onChange={(e) => setTier(e.target.value as Tier['id'])} aria-describedby={desc} aria-invalid={invalid}>
                        <option value="">Choose a membership</option>
                        {tiers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}, {t.price === 0 ? 'free' : `${money(t.price)} a month`}
                          </option>
                        ))}
                      </select>
                    )}
                  </Field>
                  <Field id="name" label="Name" error={errors.name}>
                    {(desc, invalid) => (
                      <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-describedby={desc} aria-invalid={invalid} />
                    )}
                  </Field>
                  <Field id="email" label="Email" hint="Your monthly receipt goes here." error={errors.email} full>
                    {(desc, invalid) => (
                      <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby={desc} aria-invalid={invalid} />
                    )}
                  </Field>
                </div>
                <button type="submit" className="btn btn-primary" disabled={sending}>
                  {sending ? 'Joining…' : chosen ? `Join ${chosen.name}` : 'Join'}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </>
  );
}
