import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

type Garment = {
  id: number;
  sku: string;
  title: string;
  image_url: string | null;
  color: string | null;
  materials: string | null;
  sizes_json: string | null; // JSON array
  date_made: string | null;
  year: number | null;
  collection: string | null;
  price_cents: number | null;
  show_price: number;
  created_at: string;
};

type DragState = {
  draggingId: number | null;
  pointerOffset: { x: number; y: number };
  start: { x: number; y: number };
  didMove: boolean;
};

function useDarkMode() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : false;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return { isDark, setIsDark };
}

const PAGE_SIZE = 60;

export default function ArchiveHomePage() {
  const { isDark, setIsDark } = useDarkMode();
  const [garments, setGarments] = useState<Garment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visible = useMemo(() => garments.slice(0, visibleCount), [garments, visibleCount]);

  const [selected, setSelected] = useState<Garment | null>(null);

  const [transforms, setTransforms] = useState<Record<number, { x: number; y: number }>>({});
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [didMove, setDidMove] = useState(false);
  const drag = useRef<DragState>({
    draggingId: null,
    pointerOffset: { x: 0, y: 0 },
    start: { x: 0, y: 0 },
    didMove: false,
  });

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/garments');
        if (!res.ok) throw new Error('Failed to load garments');
        const data = (await res.json()) as Garment[];
        setGarments(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load garments');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!sentinelRef.current) return;
    const el = sentinelRef.current;
    const io = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (!first?.isIntersecting) return;
        setVisibleCount((c) => Math.min(c + PAGE_SIZE, garments.length));
      },
      { rootMargin: '800px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [garments.length]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const id = drag.current.draggingId;
      if (!id) return;
      if (!drag.current.didMove) {
        const dx = Math.abs(e.clientX - drag.current.start.x);
        const dy = Math.abs(e.clientY - drag.current.start.y);
        if (dx + dy > 6) {
          drag.current.didMove = true;
          setDidMove(true);
        }
      }
      const x = e.clientX - drag.current.pointerOffset.x;
      const y = e.clientY - drag.current.pointerOffset.y;
      setTransforms((prev) => ({ ...prev, [id]: { x, y } }));
    };

    const onUp = () => {
      if (!drag.current.draggingId) return;
      drag.current.draggingId = null;
      setDraggingId(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const startDrag = (id: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const existing = transforms[id] ?? { x: 0, y: 0 };
    drag.current.draggingId = id;
    drag.current.didMove = false;
    setDidMove(false);
    setDraggingId(id);
    drag.current.pointerOffset = { x: e.clientX - rect.left - existing.x, y: e.clientY - rect.top - existing.y };
    drag.current.start = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const resetLayout = () => setTransforms({});

  const parseSizes = (sizes_json: string | null) => {
    if (!sizes_json) return [];
    try {
      const v = JSON.parse(sizes_json);
      return Array.isArray(v) ? v.map(String) : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="min-h-screen text-neutral-900 dark:text-neutral-100">
      {/* Top-right controls */}
      <div className="fixed top-3 right-3 z-50 flex items-center gap-2">
        <button
          onClick={() => setIsDark((d) => !d)}
          className="rounded-full border border-neutral-400/60 dark:border-neutral-700/80 px-3 py-1 text-xs bg-neutral-200/70 dark:bg-neutral-900/70 backdrop-blur hover:bg-neutral-200 dark:hover:bg-neutral-900"
        >
          {isDark ? 'Light' : 'Dark'}
        </button>
        <button
          onClick={resetLayout}
          className="rounded-full border border-neutral-400/60 dark:border-neutral-700/80 px-3 py-1 text-xs bg-neutral-200/30 dark:bg-neutral-900/30 backdrop-blur hover:bg-neutral-200/70 dark:hover:bg-neutral-900/70"
        >
          Reset
        </button>
      </div>

      {/* Admin entry */}
      <div className="fixed bottom-3 right-3 z-50">
        <Link to="/admin" className="text-xs underline opacity-70 hover:opacity-100">
          Admin
        </Link>
      </div>

      {/* Center reserved block */}
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-10">
        <div className="pointer-events-auto text-center select-text">
          <div className="text-lg tracking-wide">REDFORD VAN WYATT</div>
          <div className="text-xs opacity-60 mt-1">tagline</div>
          <div className="mt-3 flex items-center justify-center gap-4 text-xs">
            <a className="underline" href="https://instagram.com/redfordvanwyatt" target="_blank" rel="noreferrer">
              @redfordvanwyatt
            </a>
            <a className="underline" href="mailto:averyjaffe1@gmail.com">
              averyjaffe1@gmail.com
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] px-4 py-10">
        {loading && <div className="text-xs opacity-60">Loading…</div>}
        {error && <div className="text-xs text-red-600 dark:text-red-400">{error}</div>}

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 auto-rows-[minmax(140px,auto)]">
          {/* reserved “hole” in the grid */}
          <div
            className="hidden md:block md:col-start-2 md:col-span-2 md:row-start-2 md:row-span-2 lg:col-start-3 lg:col-span-2 lg:row-start-2 lg:row-span-2"
            aria-hidden="true"
          />

          {visible.map((g) => {
            const t = transforms[g.id];
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  if (didMove) return;
                  setSelected(g);
                }}
                onPointerDown={(e) => startDrag(g.id, e)}
                className="group relative w-full text-left"
                style={{
                  transform: t ? `translate3d(${t.x}px, ${t.y}px, 0)` : undefined,
                  transition: draggingId === g.id ? 'none' : 'transform 140ms ease-out',
                }}
              >
                <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-300/60 dark:bg-neutral-800/60">
                  {g.image_url ? (
                    <img
                      src={g.image_url}
                      alt={g.title}
                      className="h-full w-full object-cover opacity-95 group-hover:opacity-100 transition-opacity"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-xs opacity-50">no image</div>
                  )}
                </div>
                <div className="mt-2 text-[11px] opacity-75 group-hover:opacity-95">{g.title}</div>
              </button>
            );
          })}
        </div>

        <div ref={sentinelRef} className="h-10" />
      </div>

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <button className="absolute inset-0 bg-black/30" onClick={() => setSelected(null)} aria-label="Close" />
          <div className="relative z-[61] w-[min(680px,92vw)] max-h-[86vh] overflow-auto rounded-lg border border-neutral-300 dark:border-neutral-800 bg-neutral-100/95 dark:bg-neutral-950/95 backdrop-blur p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-sm">{selected.title}</div>
                <div className="text-[11px] opacity-60">{selected.sku}</div>
              </div>
              <button className="text-xs underline opacity-70 hover:opacity-100" onClick={() => setSelected(null)}>
                close
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="aspect-[3/4] overflow-hidden bg-neutral-300/60 dark:bg-neutral-800/60">
                {selected.image_url ? (
                  <img src={selected.image_url} alt={selected.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs opacity-50">no image</div>
                )}
              </div>

              <div className="text-xs leading-6">
                {selected.collection ? (
                  <div>
                    <span className="opacity-60">collection</span> — {selected.collection}
                  </div>
                ) : null}
                {selected.year ? (
                  <div>
                    <span className="opacity-60">year</span> — {selected.year}
                  </div>
                ) : null}
                {selected.date_made ? (
                  <div>
                    <span className="opacity-60">date</span> — {selected.date_made}
                  </div>
                ) : null}
                {selected.color ? (
                  <div>
                    <span className="opacity-60">color</span> — {selected.color}
                  </div>
                ) : null}
                {selected.materials ? (
                  <div>
                    <span className="opacity-60">materials</span> — {selected.materials}
                  </div>
                ) : null}
                {parseSizes(selected.sizes_json).length ? (
                  <div>
                    <span className="opacity-60">sizes</span> — {parseSizes(selected.sizes_json).join(', ')}
                  </div>
                ) : null}
                {selected.show_price === 1 && selected.price_cents !== null ? (
                  <div className="pt-2">
                    <span className="opacity-60">price</span> — ${(selected.price_cents / 100).toFixed(2)}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

