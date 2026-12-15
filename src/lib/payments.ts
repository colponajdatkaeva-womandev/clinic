// Browser side of Stripe Checkout: start a payment and read the result when
// Stripe redirects back to the site (?checkout=success&session_id=...).

import { useEffect, useState } from 'react';

export type CheckoutKind = 'booking' | 'pharmacy';

export interface CheckoutResult {
  kind: CheckoutKind;
  status: 'success' | 'cancel' | 'error';
  metadata: Record<string, string>;
  amountTotalSom: number | null;
}

export async function startCheckout(
  payload: Record<string, unknown> & { kind: CheckoutKind }
): Promise<void> {
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || typeof data.url !== 'string') {
    throw new Error(data.error || `Checkout failed (${res.status})`);
  }
  window.location.assign(data.url);
}

let pending: Promise<CheckoutResult | null> | null = null;

function clearCheckoutParams() {
  const url = new URL(window.location.href);
  ['checkout', 'session_id', 'kind'].forEach((p) => url.searchParams.delete(p));
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

function readCheckoutReturn(): Promise<CheckoutResult | null> {
  if (pending) return pending;
  pending = (async () => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get('checkout');
    if (!checkout) return null;

    if (checkout === 'cancel') {
      const kind = params.get('kind') === 'pharmacy' ? 'pharmacy' : 'booking';
      clearCheckoutParams();
      return { kind, status: 'cancel', metadata: {}, amountTotalSom: null };
    }

    const sessionId = params.get('session_id');
    if (checkout !== 'success' || !sessionId) {
      clearCheckoutParams();
      return null;
    }

    try {
      const res = await fetch(
        `/api/checkout-session?id=${encodeURIComponent(sessionId)}`
      );
      const data = await res.json().catch(() => ({}));
      const metadata: Record<string, string> = data.metadata ?? {};
      const kind: CheckoutKind = metadata.kind === 'pharmacy' ? 'pharmacy' : 'booking';
      clearCheckoutParams();
      return {
        kind,
        status: res.ok && data.paid ? 'success' : 'error',
        metadata,
        amountTotalSom: data.amountTotalSom ?? null,
      };
    } catch {
      return { kind: 'booking', status: 'error', metadata: {}, amountTotalSom: null };
    }
  })();
  return pending;
}

// Returns the checkout result for this section once, after redirect from Stripe.
export function useCheckoutReturn(kind: CheckoutKind): CheckoutResult | null {
  const [result, setResult] = useState<CheckoutResult | null>(null);
  useEffect(() => {
    let active = true;
    readCheckoutReturn().then((r) => {
      if (active && r && r.kind === kind) setResult(r);
    });
    return () => {
      active = false;
    };
  }, [kind]);
  return result;
}

// Tells the clinic (Telegram) about a booking or reservation paid at the
// clinic or by QR. Fire-and-forget: the patient's flow never waits for it.
export function notifyClinic(
  payload: Record<string, unknown> & {
    kind: CheckoutKind;
    payment: 'clinic' | 'qr';
    code: string;
  }
): void {
  fetch('/api/notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}
