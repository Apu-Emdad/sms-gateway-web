/**
 * A new Idempotency-Key. crypto.randomUUID only exists on https or localhost,
 * so a plain-http address on the network gets a random fallback.
 */
export const newIdempotencyKey = (): string =>
  typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
