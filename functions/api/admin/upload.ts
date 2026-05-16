import type { PagesFunction } from '@cloudflare/workers-types';
import { r2KeyToPathSegment } from '../../lib/r2-key-path';

type Env = {
  R2: R2Bucket;
  ADMIN_PASSWORD: string;
  PUBLIC_R2_BASE_URL?: string;
};

function isAdmin(req: Request, env: Env) {
  const pass = req.headers.get('x-admin-password') || '';
  return Boolean(env.ADMIN_PASSWORD) && pass === env.ADMIN_PASSWORD;
}

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  if (!isAdmin(request, env)) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return Response.json({ error: 'Missing file' }, { status: 400 });
  if (!file.type.startsWith('image/')) return Response.json({ error: 'Only images allowed' }, { status: 400 });

  const ext = file.name.includes('.') ? file.name.split('.').pop() : 'jpg';
  const key = `garments/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  await env.R2.put(key, file.stream(), {
    httpMetadata: { contentType: file.type },
  });

  const base = env.PUBLIC_R2_BASE_URL || '';
  if (base) {
    return Response.json({ url: `${base.replace(/\/$/, '')}/${key}` });
  }

  return Response.json({ url: `/api/r2/${r2KeyToPathSegment(key)}` });
};
