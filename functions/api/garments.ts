import type { PagesFunction } from '@cloudflare/workers-types';

export const onRequest: PagesFunction<{ DB: D1Database }> = async ({ env }) => {
  const { results } = await env.DB.prepare(
    `SELECT id, sku, title, image_url, color, materials, sizes_json, date_made, year, collection, price_cents, show_price, created_at
     FROM garments
     ORDER BY created_at DESC`
  ).all();

  return Response.json(results, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
};

