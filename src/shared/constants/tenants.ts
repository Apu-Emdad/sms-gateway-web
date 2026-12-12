/** the seed tenants and their local test API keys (see the backend README). */
export const TENANTS = [
  { name: 'Acme Bank', apiKey: 'acme-test-key-0001' },
  { name: 'ShopFast', apiKey: 'shopfast-test-key-0001' },
] as const;

export type TenantApiKey = (typeof TENANTS)[number]['apiKey'];
