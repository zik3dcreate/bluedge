/**
 * Client logos for the homepage testimonials section.
 * ⚠ PLACEHOLDERS: anonymous "Client logo" tiles. Only add real client logos
 * with written permission from each client.
 */
export type Client = { name: string; slug: string; logo: string };

export const clients: Client[] = Array.from({ length: 6 }, (_, i) => ({
  name: `Client ${i + 1} (placeholder)`,
  slug: `client-${i + 1}`,
  logo: `/images/clients/client-${i + 1}.svg`,
}));
