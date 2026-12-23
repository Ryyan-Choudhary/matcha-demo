// Google Analytics 4 through gtag.js.
// The Google tag sends the first page_view when it loads. Later page changes are
// sent by hand (see RouteTracker), so in the web stream's Enhanced measurement
// settings turn off "Page changes based on browser history events" to avoid
// counting those twice.

type Params = Record<string, unknown>;

export type GaItem = {
  item_id: string;
  item_name: string;
  item_category?: string;
  price: number;
  quantity?: number;
  promotion_id?: string;
  promotion_name?: string;
};

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// From .env during development, or from the server-filled meta tag in production.
const fromMeta = document.querySelector<HTMLMetaElement>('meta[name="ga-measurement-id"]')?.content ?? '';
const MEASUREMENT_ID =
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || (fromMeta.startsWith('G-') ? fromMeta : '');
let started = false;

export function initAnalytics() {
  if (started) return;
  started = true;
  if (!MEASUREMENT_ID) {
    console.info('[analytics] VITE_GA_MEASUREMENT_ID is empty, so events are only logged here.');
    return;
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());

  // Add ?debug_mode=1 to any URL to see this visit in Admin > DebugView.
  const debug = new URLSearchParams(window.location.search).has('debug_mode');
  window.gtag('config', MEASUREMENT_ID, debug ? { debug_mode: true } : {});
}

export function track(name: string, params: Params = {}) {
  if (import.meta.env.DEV || !MEASUREMENT_ID) console.info('[analytics]', name, params);
  window.gtag?.('event', name, params);
}

export function trackPageView(title: string) {
  track('page_view', { page_title: title, page_location: window.location.href });
}
