import type { PagesFunction } from '@cloudflare/workers-types';
import { z } from 'zod';

type Env = {
  DB: D1Database;
  ADMIN_PASSWORD: string;
};

/** Upload may return `/api/r2/...` when no public R2 base is configured — not a full URL. */
function isAllowedImageUrl(s: string): boolean {
  if (s.startsWith('/')) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

const garmentCreateSchema = z.object({
  sku: z.string().min(1),
  title: z.string().min(1),
  image_url: z
    .union([
      z.null(),
      z.string().refine(isAllowedImageUrl, {
        message: 'image_url must be an http(s) URL or a site-relative path starting with /',
      }),
    ])
    .optional(),
  color: z.string().nullable().optional(),
  materials: z.string().nullable().optional(),
  sizes_json: z.string().nullable().optional(),
  date_made: z.string().nullable().optional(),
  year: z.number().int().nullable().optional(),
  collection: z.string().nullable().optional(),
  price_cents: z.number().int().nullable().optional(),
  show_price: z.number().int().min(0).max(1),
});

function isAdmin(req: Request, env: Env) {
  const pass = req.headers.get('x-admin-password') || '';
  return Boolean(env.ADMIN_PASSWORD) && pass === env.ADMIN_PASSWORD;
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAdmin(request, env)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (request.method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT id, sku, title, image_url, color, materials, sizes_json, date_made, year, collection, price_cents, show_price, created_at
       FROM garments
       ORDER BY created_at DESC`
    ).all();
    return Response.json(results, { headers: { 'Cache-Control': 'no-store' } });
  }

  if (request.method === 'POST') {
    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = garmentCreateSchema.safeParse(json);
    if (!parsed.success) {
      return Response.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const stmt = env.DB.prepare(
      `INSERT INTO garments
        (sku, title, image_url, color, materials, sizes_json, date_made, year, collection, price_cents, show_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      data.sku,
      data.title,
      data.image_url ?? null,
      data.color ?? null,
      data.materials ?? null,
      data.sizes_json ?? null,
      data.date_made ?? null,
      data.year ?? null,
      data.collection ?? null,
      data.price_cents ?? null,
      data.show_price
    );

    try {
      const result = await stmt.run();
      return Response.json({ id: result.meta.last_row_id }, { status: 201 });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes('UNIQUE constraint')) {
        return Response.json({ error: 'Duplicate SKU' }, { status: 409 });
      }
      console.error('garments INSERT failed:', e);
      return Response.json({ error: 'Database error' }, { status: 500 });
    }
  }

  return new Response('Method Not Allowed', { status: 405 });
};

