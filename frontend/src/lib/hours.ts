// Index matches Date.getDay(): 0 is Sunday. Keep in step with opening_hours() in the backend.
export const HOURS: { day: string; open: string | null; close: string | null }[] = [
  { day: 'Sunday', open: '09:00', close: '19:00' },
  { day: 'Monday', open: null, close: null },
  { day: 'Tuesday', open: '08:00', close: '19:00' },
  { day: 'Wednesday', open: '08:00', close: '19:00' },
  { day: 'Thursday', open: '08:00', close: '19:00' },
  { day: 'Friday', open: '08:00', close: '19:00' },
  { day: 'Saturday', open: '09:00', close: '19:00' },
];

const LAST_BOOKING = '17:30';
const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const pad = (n: number) => String(n).padStart(2, '0');

export function formatTime(t: string) {
  const h = Number(t.slice(0, 2));
  const m = t.slice(3, 5);
  const suffix = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === '00' ? `${h12} ${suffix}` : `${h12}:${m} ${suffix}`;
}

export function parseDate(value: string) {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toDateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function bookingSlots(date: Date, now = new Date()) {
  const open = HOURS[date.getDay()].open;
  if (!open) return [];
  const sameDay = toDateValue(date) === toDateValue(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const slots: string[] = [];
  for (let m = toMinutes(open); m <= toMinutes(LAST_BOOKING); m += 30) {
    if (!sameDay || m > nowMin) slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return slots;
}

export function openStatus(now = new Date()) {
  const today = HOURS[now.getDay()];
  const nowMin = now.getHours() * 60 + now.getMinutes();
  if (today.open && today.close) {
    if (nowMin < toMinutes(today.open)) return { open: false, text: `Opens today at ${formatTime(today.open)}` };
    if (nowMin < toMinutes(today.close)) return { open: true, text: `Open now until ${formatTime(today.close)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const next = HOURS[(now.getDay() + i) % 7];
    if (next.open) {
      const when = i === 1 ? 'tomorrow' : next.day;
      return { open: false, text: `Closed now. Opens ${when} at ${formatTime(next.open)}` };
    }
  }
  return { open: false, text: 'Closed now' };
}
