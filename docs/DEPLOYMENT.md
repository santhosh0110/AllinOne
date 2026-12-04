# EverydayKit — Deployment Guide

## Overview
EverydayKit is a 100% static website. Any static file server or CDN can host it without Node.js, PHP, Python, or database services at runtime.

## Option 1: Cloudflare Pages (Recommended)
1. Push the repository to GitHub or GitLab.
2. In Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**.
3. Configure build settings:
   - **Framework preset**: `None`
   - **Build command**: *(leave empty)*
   - **Build output directory**: `/` (or `.`)
4. Deploy. Cloudflare Pages automatically serves `404.html` on unknown routes and enforces HTTPS.
5. **Custom Domain**: Go to **Custom domains** -> add your domain -> follow Cloudflare DNS CNAME instructions.

## Option 2: GitHub Pages
1. Push the repository to GitHub.
2. Go to **Settings** -> **Pages**.
3. Under **Build and deployment**, set Source to **Deploy from a branch**, select `main` and `/ (root)`.
4. Wait for the deployment action to finish. All relative `data-root` links work automatically on `https://<user>.github.io/<repo>/`.
5. **Custom Domain**: Add a `CNAME` file at the repo root or configure it in Pages settings and enable **Enforce HTTPS**.

## Local Development Server
Because ES6 modules require HTTP(S) rather than `file://`:
- Using Python: `python -m http.server 8080`
- Using Node: `npx serve . -p 8080`
Then open `http://localhost:8080/`.

## Pre-Deployment Checklist
- [ ] Update `SITE_CONFIG.baseUrl` in `config/site-config.js`, `sitemap.xml`, `robots.txt`, and canonical links to match your production domain.
- [ ] Update payment placeholders in `config/donation-config.js` (or leave disabled/placeholder if not accepting donations yet).
- [ ] Run `npm test` and confirm all unit and integration tests pass.
- [ ] Verify no secrets or personal credentials are committed in Git.
