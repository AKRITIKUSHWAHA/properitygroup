# SEO Redirects & URL Preservation (P28)

## 1. Confirmed 301 Redirects (`frontend/public/_redirects` & `netlify.toml`)
| Old Path | Status | Target Path | Notes |
| --- | --- | --- | --- |
| `/construction/*`, `/construction` | `301!` | `/services/building-survey-level-3` | Retired construction section |
| `/real-estate/*`, `/real-estate` | `301!` | `/services/valuation-report` | Retired real-estate section |
| `/which-survey`, `/what-survey` | `301!` | `/what-survey-do-i-need` | Canonical tool URL |
| `/about` | `301!` | `/about-us` | Canonical about URL |
| `/quote` | `301!` | `/request-quote` | Canonical quote URL |

## 2. Unknown Routes (Proper HTTP 404)
- Prerendered public routes are served directly as static `dist/<route>/index.html`.
- Authenticated portal/auth SPA routes (`/admin/*`, `/customer/*`, `/surveyor/*`, `/staff/*`, `/login*`, `/register`, etc.) rewrite to `/app.html` (`200`).
- All other unknown paths fall through to `/* /404.html 404` so search engines receive a genuine HTTP 404 status.

## 3. Live `njspropertygroup.com` Legacy URLs (Pending Client / Developer List)
Per P28 rules, we have **not guessed** historical URLs from the live `njspropertygroup.com` site.
Once the client/developer provides the exported URL inventory (from Google Search Console / WordPress / sitemap), add each legacy path as a `301!` rule above the SPA/404 fallback in `frontend/public/_redirects` and `netlify.toml`.
