import type { ReactNode } from 'react';

type Props = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  full?: boolean;
  children: (describedBy: string | undefined, invalid: boolean) => ReactNode;
};

// A labelled form field with its hint and error placed right under the input.
export default function Field({ id, label, hint, error, full, children }: Props) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={full ? 'field full' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      )}
      {children(ids, Boolean(error))}
      {error && (
        <p id={`${id}-error`} className="error">
          {error}
        </p>
      )}
    </div>
  );
}

export function focusFirstError(errors: Record<string, string>, order: string[]) {
  const first = order.find((k) => errors[k]);
  if (first) document.getElementById(first)?.focus();
}
