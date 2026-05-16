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

### 1. Login

```bash
npx wrangler login
```

### 2. Create D1

```bash
npx wrangler d1 create rvw_archive
```

Put the returned `database_id` into `wrangler.toml`.

### 3. Create R2 bucket

```bash
npx wrangler r2 bucket create rvw-archive
```

### 4. Run migrations (remote)

```bash
npx wrangler d1 execute rvw_archive --remote --file migrations/0001_init.sql
```

### 5. GitHub → Cloudflare Pages (automatic builds)

Repository: [github.com/wattagebanks/rvw.archive](https://github.com/wattagebanks/rvw.archive)

Before connecting, confirm `git remote -v` points at this repo (or your fork—you will authorize that repo in Cloudflare).

**If the Pages project already exists** (recommended so you reuse bindings and domains), e.g. **`rvw-archive`** created earlier via CLI or dashboard:

1. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → select **`rvw-archive`** → **Settings** → **Builds & deployments** (sometimes labeled **Build configuration** depending on dashboard version).
2. Choose **Connect to Git** / **Link Git repository** and authorize GitHub if prompted.
3. Select **`wattagebanks/rvw.archive`** (or your fork).
4. **Production branch**: `main`.
5. **Build settings**:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
6. **Save and Deploy**.

**Otherwise** (creating a brand-new Pages app from the wizard):

1. **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**, then repeat the repo/build steps above.

After Git is connected, every push to `main` updates production (`<pages-project-name>.pages.dev` and any custom domains). Pushes to other branches get **preview deployments** automatically. Each preview gets a hash URL; Cloudflare also exposes a stable branch preview alias (`branch-name.<project>.pages.dev`, normalized per [preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)).

### 6. Environment variables (Production and Preview builds)

Under the Pages project **Variables and secrets** (or equivalent):

1. **`NODE_VERSION`** = `22` (or `20`) so `npm run build` and Vite run on a compatible Node—the repo also declares Node in **`package.json`** (`engines`), but setting **`NODE_VERSION`** in Pages matches Cloudflare’s [build configuration guidance](https://developers.cloudflare.com/pages/configuration/build-image/).
2. Optional: **`PUBLIC_R2_BASE_URL`** if you use a public-facing R2 base URL (parity with `[vars]` in `wrangler.toml`).

Do this step **before** relying on CLI-only deploys disappearing; CI builds inherit these values.

### 7. Secrets (Pages, not Workers)

`/admin` needs **`ADMIN_PASSWORD`** as a **Pages** secret. Set it in the Pages project’s **Secrets** UI, **after** the project exists—or from the CLI targeting **Pages** (not plain `wrangler secret put`, which targets Workers):

```bash
npx wrangler pages secret put ADMIN_PASSWORD --project-name rvw-archive
```

### 8. Bindings (D1 + R2)

**Bindings on Pages:** In the Pages project go to **Settings** → **Functions** and attach the same **D1** and **R2** bindings as [`wrangler.toml`](wrangler.toml) (**`DB`**, **`R2`**). Confirm the migration has been applied remotely (step **4**); if bindings are missing or mismatched, routes under `functions/` will fail at runtime.

### 9. Optional: custom domains

Under the Pages project → **Custom domains**, add **redfordvanwyatt.com** or your hostname.
