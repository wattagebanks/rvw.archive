# RVW Archive (Cloudflare Pages + Workers Functions + D1 + R2)

Clean rebuild of your archive-first site.

## What it does (MVP)

- `/` **Archive home**: endless grid, draggable tiles (temporary), Reset button, click-to-popup (title/color/materials/sizes/date/year/collection + optional price), centered text block, dark mode toggle.
- `/admin` **Admin**: one-password unlock, upload image to R2, create garments in D1, toggle `show price`.

## Local dev

```bash
npm run dev:pages
```

Open `http://localhost:8788/` and `http://localhost:8788/admin`.

The admin password for local dev comes from `.dev.vars` (not committed).

## Cloudflare setup (once you login)

1. Login:
```bash
npx wrangler login
```

2. Create D1:
```bash
npx wrangler d1 create rvw_archive
```
Put the returned `database_id` into `wrangler.toml`.

3. Create R2 bucket:
```bash
npx wrangler r2 bucket create rvw-archive
```

4. Run migrations (remote):
```bash
npx wrangler d1 execute rvw_archive --remote --file migrations/0001_init.sql
```

5. Set the admin password secret:
```bash
npx wrangler secret put ADMIN_PASSWORD
```

6. Pages + domain:
- Create a **Cloudflare Pages** project for this repo.
- Add your custom domain `redfordvanwyatt` in the Pages settings.

Optional: if you set a public base URL for R2 (public bucket or custom domain), set `PUBLIC_R2_BASE_URL`.
