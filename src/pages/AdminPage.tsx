import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

type Garment = {
  id: number;
  sku: string;
  title: string;
  image_url: string | null;
  color: string | null;
  materials: string | null;
  sizes_json: string | null;
  date_made: string | null;
  year: number | null;
  collection: string | null;
  price_cents: number | null;
  show_price: number;
  created_at: string;
};

const ADMIN_PASSWORD_KEY = 'rvw_admin_password';

function centsFromDollars(s: string): number | null {
  const trimmed = s.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

export default function AdminPage() {
  const [password, setPassword] = useState(() => localStorage.getItem(ADMIN_PASSWORD_KEY) || '');
  const [authed, setAuthed] = useState(false);

  const [rows, setRows] = useState<Garment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    sku: '',
    title: '',
    color: '',
    materials: '',
    sizes: 'Custom Fit',
    date_made: '',
    year: '',
    collection: '',
    show_price: false,
    price: '',
  });

  const headers = useMemo(() => ({ 'x-admin-password': password }), [password]);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/admin/garments', { headers });
      if (!res.ok) throw new Error('Unauthorized or failed to load');
      const data = (await res.json()) as Garment[];
      setRows(Array.isArray(data) ? data : []);
      setAuthed(true);
    } catch (e) {
      setAuthed(false);
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const savePassword = () => {
    localStorage.setItem(ADMIN_PASSWORD_KEY, password);
    load();
  };

  const uploadImage = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', headers, body: fd });
    if (!res.ok) throw new Error('Upload failed');
    const data = (await res.json()) as { url: string };
    return data.url;
  };

  const create = async (imageUrl: string | null) => {
    const sizesArr = form.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const body = {
      sku: form.sku.trim(),
      title: form.title.trim(),
      image_url: imageUrl,
      color: form.color.trim() || null,
      materials: form.materials.trim() || null,
      sizes_json: JSON.stringify(sizesArr),
      date_made: form.date_made.trim() || null,
      year: form.year.trim() ? Number(form.year.trim()) : null,
      collection: form.collection.trim() || null,
      show_price: form.show_price ? 1 : 0,
      price_cents: form.show_price ? centsFromDollars(form.price) : null,
    };

    const res = await fetch('/api/admin/garments', {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Create failed');
    await load();
    setForm({
      sku: '',
      title: '',
      color: '',
      materials: '',
      sizes: 'Custom Fit',
      date_made: '',
      year: '',
      collection: '',
      show_price: false,
      price: '',
    });
  };

  return (
    <div className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <div className="text-sm">
            <div className="opacity-70">Admin</div>
            <div className="text-lg">REDFORD VAN WYATT</div>
          </div>
          <Link to="/" className="text-xs underline opacity-70 hover:opacity-100">
            back
          </Link>
        </div>

        <div className="mt-6 rounded-lg border border-neutral-300/80 dark:border-neutral-800 bg-neutral-200/40 dark:bg-neutral-950/40 p-4">
          <div className="text-xs opacity-70 mb-2">Password</div>
          <div className="flex gap-2">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm"
              placeholder="admin password"
            />
            <button
              onClick={savePassword}
              className="rounded border border-neutral-300 dark:border-neutral-800 px-3 py-2 text-sm bg-white/60 dark:bg-black/60 hover:bg-white dark:hover:bg-black"
            >
              unlock
            </button>
          </div>
          {error && <div className="mt-2 text-xs text-red-600 dark:text-red-400">{error}</div>}
        </div>

        <div className="mt-8 rounded-lg border border-neutral-300/80 dark:border-neutral-800 bg-neutral-200/40 dark:bg-neutral-950/40 p-4">
          <div className="text-sm mb-4">Add garment</div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm"
              placeholder="SKU (unique)"
              value={form.sku}
              onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
            />
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm"
              placeholder="Color"
              value={form.color}
              onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
            />
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm"
              placeholder="Materials (fabric contents)"
              value={form.materials}
              onChange={(e) => setForm((f) => ({ ...f, materials: e.target.value }))}
            />
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm md:col-span-2"
              placeholder="Sizes (comma separated, e.g. S, M, L) — or 'Custom Fit'"
              value={form.sizes}
              onChange={(e) => setForm((f) => ({ ...f, sizes: e.target.value }))}
            />
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm"
              placeholder="Date made (e.g. 2026-05-12)"
              value={form.date_made}
              onChange={(e) => setForm((f) => ({ ...f, date_made: e.target.value }))}
            />
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm"
              placeholder="Year"
              value={form.year}
              onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
            />
            <input
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm md:col-span-2"
              placeholder="Collection"
              value={form.collection}
              onChange={(e) => setForm((f) => ({ ...f, collection: e.target.value }))}
            />
          </div>

          <div className="mt-3 flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.show_price}
                onChange={(e) => setForm((f) => ({ ...f, show_price: e.target.checked }))}
              />
              show price
            </label>
            <input
              disabled={!form.show_price}
              className="rounded border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-black px-3 py-2 text-sm disabled:opacity-40"
              placeholder="Price (USD)"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <input
              type="file"
              accept="image/*"
              className="text-sm"
              id="imageFile"
            />
            <button
              disabled={!authed || loading || !form.sku.trim() || !form.title.trim()}
              onClick={async () => {
                try {
                  setLoading(true);
                  setError(null);
                  const input = document.getElementById('imageFile') as HTMLInputElement | null;
                  const file = input?.files?.[0] || null;
                  const url = file ? await uploadImage(file) : null;
                  await create(url);
                  if (input) input.value = '';
                } catch (e) {
                  setError(e instanceof Error ? e.message : 'Failed');
                } finally {
                  setLoading(false);
                }
              }}
              className="rounded border border-neutral-300 dark:border-neutral-800 px-3 py-2 text-sm bg-white/60 dark:bg-black/60 hover:bg-white dark:hover:bg-black disabled:opacity-40"
            >
              add
            </button>
          </div>
        </div>

        <div className="mt-8">
          <div className="text-sm mb-3">Existing garments</div>
          <button
            onClick={load}
            className="text-xs underline opacity-70 hover:opacity-100"
            disabled={loading || !password}
          >
            refresh
          </button>
          <div className="mt-3 grid grid-cols-1 gap-2">
            {rows.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between rounded border border-neutral-300/80 dark:border-neutral-800 bg-white/40 dark:bg-black/30 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate">{g.title}</div>
                  <div className="opacity-60 truncate">{g.sku}</div>
                </div>
                <div className="opacity-60">{g.year ?? ''}</div>
              </div>
            ))}
            {!rows.length && !loading && <div className="text-xs opacity-60">none yet</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

