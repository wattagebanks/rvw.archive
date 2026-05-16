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

6. GitHub → automatic Cloudflare Pages deploys (production + feature branches)

Repository: [github.com/wattagebanks/rvw.archive](https://github.com/wattagebanks/rvw.archive)

One-time connect (dashboard):

1. In [Cloudflare Dashboard](https://dash.cloudflare.com/) open **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Authorize GitHub if asked, then choose **`wattagebanks/rvw.archive`**.
3. **Production branch**: `main`
4. **Build settings**:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Under **Environment variables (production and preview)**, add **`NODE_VERSION`** = `22` (or `20`) so Vite 8 builds reliably.
6. **Save and Deploy**.

After this, every push to `main` updates production (`<pages-project-name>.pages.dev` and any custom domains). Pushes to other branches get **preview deployments** automatically. Each preview has a unique hash URL; Cloudflare also creates a **stable branch alias** `branch-name.<pages-project-name>.pages.dev` (branch name lowercased, `/` → `-`, per [preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)). Example: branch `feature/grid` → `feature-grid.<project>.pages.dev`.

**Bindings on Pages:** In the Pages project go to **Settings** → **Functions** and attach the same **D1** and **R2** bindings your `wrangler.toml` uses (`DB`, `R2`), run the remote migration, and set **Secrets** (e.g. `ADMIN_PASSWORD`) for production/preview as needed.

7. Custom domain (optional): add `redfordvanwyatt` (or your domain) under the Pages project’s **Custom domains**.

Optional: if you use a public R2 base URL, set **`PUBLIC_R2_BASE_URL`** in Pages **Environment variables**.
