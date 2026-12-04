# URL inventory and redirects

## New site
| URL | Notes |
|---|---|
| `/` | Entry page: English default, honours `?lang=ar`, remembered choice, browser language; `<noscript>` refresh to `/en/`. Canonical → `/en/`. Not in the sitemap. |
| `/en/` `/ar/` | Home |
| `/en/services/` `/ar/services/` | Services |
| `/en/articles/` `/ar/articles/` | Articles index |
| `/en/about/` `/ar/about/` | About |
| `/en/contact/` `/ar/contact/` | Contact |
| `/en/articles/mobile-app-marketing-strategy/` | English article (no Arabic equivalent) |
| `/ar/articles/increase-app-downloads/` | Arabic article (no English equivalent) |

Language switch: paired pages ↔ their true equivalent. Unpaired articles switch to the other language's **articles index**; no hreflang is emitted between them.

## Old site → new
The old site was a single static page, so there were no deep URLs to redirect.

| Old | New | How |
|---|---|---|
| `/` | `/` (→ `/en/` or `/ar/`) | entry page |
| `/?lang=ar`, `/?lang=en` | `/ar/`, `/en/` | entry page script |
| `/#services` | `/<lang>/services/` | entry page script (hash) |
| `/#about` | `/<lang>/about/` | entry page script |
| `/#contact` | `/<lang>/contact/` | entry page script |
| `/#work` | `/<lang>/` | no equivalent (case studies hidden) |
| `/#process` | `/<lang>/` | process now lives on Home |

Hash fragments never reach servers, so they are handled in the entry page's script, not by HTTP redirects. If the old domain differs from the new one, add 301s from the old domain's `/` to the new origin at the DNS/host level.
