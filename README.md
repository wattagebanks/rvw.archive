# RVW Archive (Cloudflare Pages + Workers Functions + D1 + R2)

Clean rebuild of your archive-first site.

## Production (Git → Cloudflare Pages)

| | |
|--|--|
| **Pages project** | **`archive-rvw`** ([dashboard](https://dash.cloudflare.com/?to=/:account/workers-and-pages)) |
| **URL** | [https://archive-rvw.pages.dev](https://archive-rvw.pages.dev) |
| **GitHub** | [wattagebanks/rvw.archive](https://github.com/wattagebanks/rvw.archive) · **`main`** |
| **Build** | `npm run build` → output **`dist`** |

Cloudflare Pages project names must be **1–58 lowercase characters and dashes only** ([invalid name errors](https://developers.cloudflare.com/pages/)) — so **`archive.rvw` is not a valid slug**; this deployment uses **`archive-rvw`** (closest match). Point **archive.rvw** or any hostname at this project via **Custom domains**.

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

Put the returned `database_id` into [`wrangler.toml`](wrangler.toml).

### 3. Create R2 bucket

```bash
npx wrangler r2 bucket create rvw-archive
```

### 4. Run migrations (remote)

```bash
npx wrangler d1 execute rvw_archive --remote --file migrations/0001_init.sql
```

### 5. GitHub → Cloudflare Pages (automatic builds)

This repo is wired to **`archive-rvw`** via **native Git integration** (Cloudflare builds on push). If you recreate the Pages app: [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) → **Create application** → **Pages** → **Connect to Git** ([guide](https://developers.cloudflare.com/pages/get-started/git-integration/)).

**Direct-upload caveat:** If you create a project with **`wrangler pages deploy`** instead, it becomes [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) — you **cannot** attach Git to that project later; you’d need a new Git-connected Pages project ([docs](https://developers.cloudflare.com/pages/get-started/direct-upload/)).

**Optional:** Deploy from GitHub without Cloudflare Git using [`wrangler pages deploy`](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/) in CI (`CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`).

### 6. Environment variables (Production / Preview builds)

Configured in the **`archive-rvw`** project (or mirrored in the wizard):

1. **`NODE_VERSION`** = `22` — also declared in **`package.json`** [`engines`](package.json); see Cloudflare’s [build image docs](https://developers.cloudflare.com/pages/configuration/build-image/).
2. Optional: **`PUBLIC_R2_BASE_URL`** (matches `[vars]` in [`wrangler.toml`](wrangler.toml)).

### 7. Secrets (Pages, not Workers)

`/admin` needs **`ADMIN_PASSWORD`** as a **Pages** secret ([dashboard secrets](https://developers.cloudflare.com/pages/configuration/git-integration/) or CLI):

```bash
npx wrangler pages secret put ADMIN_PASSWORD --project-name archive-rvw
```

Avoid **`wrangler secret put`** — that targets **Workers**, not Pages.

### 8. Bindings (D1 + R2)

Ensure **D1** binding **`DB`** → database **`rvw_archive`** and **R2** binding **`R2`** → bucket **`rvw-archive`**, aligned with [`wrangler.toml`](wrangler.toml). In the dashboard: Pages project **`archive-rvw`** → **Settings** → **Functions** (see [bindings](https://developers.cloudflare.com/pages/functions/bindings/)). If migrations or bindings drift, `/api/*` routes can fail.

### 9. Optional: custom domains

Under **`archive-rvw`** → **Custom domains**, attach **archive.rvw** (or another hostname) via DNS.
