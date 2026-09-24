export function loadSnapScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.snap) return resolve(true);

    const isProduction = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true';
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '';
    const src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';

    const existing = document.querySelector(`script[src*="snap/snap.js"]`);
    if (existing) {
      if (window.snap) return resolve(true);
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      // Fallback timeout
      setTimeout(() => resolve(!!window.snap), 2000);
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    if (clientKey) {
      script.setAttribute('data-client-key', clientKey);
    }
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn('Gagal memuat skrip Midtrans Snap.');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}
