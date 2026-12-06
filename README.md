# Artifice

This repository holds two things:

- **Artifice's installers and update feed**, on the [releases page](https://github.com/alberthodo/ArtificeAppDownload/releases). The app updates itself from `latest.json` there. The app's source code is private.
- **The Artifice website**: the approved designs (`designs/website`) turned into pages, built by Vite and deployed on Vercel.

| Computer | Installer |
|---|---|
| Mac with Apple Silicon (M1 and later) | `Artifice_<version>_aarch64.dmg` |
| Mac with Intel | `Artifice_<version>_x64.dmg` |
| Windows PC (most) | `Artifice_<version>_x64-setup.exe` |
| Windows on ARM (Snapdragon) | `Artifice_<version>_arm64-setup.exe` |

What changed in each version: [CHANGELOG.md](CHANGELOG.md). The website shows only released versions.

## The website

The designs in `designs/website` are the source. `scripts/port-designs.py` turns them into the site:
`site/*.html` (one page each) and `public/assets/` (their styles, scripts and pictures). Never edit those by
hand; change the design, then run the port again.

```bash
npm install
npm run port       # designs/website -> site/ and public/assets/
npm run dev        # http://localhost:5173
npm run build      # into dist/
```

What the designs only pretend is done for real by the modules in `site/js/`:

| Module | What it does |
|---|---|
| `sign-in.js` | The sign-in page the app and `artifice login` open (Supabase, PKCE) |
| `checkout.js` | The payment page the app opens: Stripe's fields inside the design |
| `docs-page.js` | `/docs/<page>`: the docs article design, filled in from `content/docs/*.md` |
| `search.js` | The ⌘K search sheet on every page, over the docs |
| `releases.js` | Points download links at the newest GitHub release once there is one |

Addresses are clean (`/about`, not `about.html`). `vercel.json` redirects the old ones (`/privacy`,
`/terms`, `/student`) and serves every `/docs/<page>` from `docs-page.html`. The security policy runs no
inline scripts, so the port moves each page's own script into `public/assets/pages/`.

### Deploying on Vercel

1. Import this repository in Vercel. It detects Vite; `vercel.json` sets the build, page routing and security headers.
2. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Supabase › Project settings › API). The anon key is public by design. Without them, the sign-in page says sign-in isn't open yet.
3. Add your domain. Never use hodo.studio.
4. In Supabase › Authentication › URL Configuration, add `https://<domain>/sign-in**` to the allowed redirect URLs. Turn on these providers:
   - Google;
   - Apple, later (the sign-in page doesn't show it yet; add an Apple button to the sign-in design, and `site/js/sign-in.js` picks it up);
   - Azure, for Microsoft;
   - Email, with the magic link email and a sending service such as Resend.
5. Build the app with `ARTIFICE_SIGNIN_URL=https://<domain>/sign-in`, together with `ARTIFICE_SUPABASE_URL` and `ARTIFICE_SUPABASE_ANON_KEY`.
6. Deploy the account deletion function: `supabase functions deploy delete-account` (source in `supabase/functions/delete-account`).

The old GitHub Pages files moved:
- `privacy.html` is now `/privacy`, and `changelog.html` is now `/changelog`. Vercel redirects the old addresses.
- The icons and the link preview image moved to `public/`.
