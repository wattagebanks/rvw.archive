import type { PagesFunction } from '@cloudflare/workers-types';
import { r2KeyLookupCandidates } from '../../lib/r2-key-path';

function pathParamToTail(path: string | string[] | undefined): string {
  if (path === undefined) return '';
  return Array.isArray(path) ? path.join('/') : path;
}

export const onRequest: PagesFunction<{ R2: R2Bucket }> = async ({ env, params }) => {
  const tail = pathParamToTail(params.path as string | string[] | undefined);
  if (!tail) return new Response('Not found', { status: 404 });

  for (const key of r2KeyLookupCandidates(tail)) {
    const obj = await env.R2.get(key);
    if (obj) {
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return new Response(obj.body, { headers });
    }
  }

  return new Response('Not found', { status: 404 });
};
