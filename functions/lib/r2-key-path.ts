/** Single path segment safe for `/api/r2/<segment>` (no `/` or `%2F` in URL). */
export function r2KeyToPathSegment(key: string): string {
  const bytes = new TextEncoder().encode(key);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  const b64 = btoa(bin);
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function tryOpaqueToKey(segment: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(segment) || segment.length < 8) return null;
  try {
    const b64 = segment.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((segment.length + 3) % 4);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)!;
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

/** Resolve stored URL tail (param from `[key]`) to R2 object keys to try, in order. */
export function r2KeyLookupCandidates(param: string): string[] {
  const out: string[] = [];
  if (!param) return out;

  if (param.includes('%')) {
    try {
      out.push(decodeURIComponent(param));
    } catch {
      /* ignore */
    }
  }

  const opaque = tryOpaqueToKey(param);
  if (opaque) out.push(opaque);

  out.push(param);

  return [...new Set(out.filter(Boolean))];
}
