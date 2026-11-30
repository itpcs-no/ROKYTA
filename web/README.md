# Web rokyta.eu (vetva gh-pages)

| Adresa | Zdroj |
|---|---|
| `/` | `web/pages/index.html` – úvod s tromi projektmi; staré odkazy `/#snapshot…` presmeruje na `/apartmany/` |
| `/apartmany/` | obsah `dist/` (3D prehliadka, Realism pass 2) + menu „Projekty“ (`menu.html`, `menu_css.html`) |
| `/apartmany/rozpocet.html` | `web/pages/apartmany/rozpocet.html` |
| `/dss/` | `web/pages/dss/` – Dom seniorov |
| `/medirok/` | `web/pages/medirok/` – MediRok; `model.html` je zatiaľ zástupná stránka, kým nepríde 3D model |

Rokyta 2 (`/2/`) bola 30. 11. 2026 zrušená.

Zostavenie: `python3 web/assemble.py deploy <priečinok s obsahom koreňa 3D prehliadky>` – výsledok v `web/out/deploy`, ten sa skopíruje do vetvy `gh-pages` (s `CNAME` a `.nojekyll`). Pri zmene 3D prehliadky treba predtým zostaviť nový balík `app.<čas>.js` (pozri README v koreni).
