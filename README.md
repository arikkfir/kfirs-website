# KFIRS website

Five static sites, served by one Caddy, each in English and Hebrew but the last ([the design](docs/website/designs/three-sites.mdx)): [www.kfirs.com](https://www.kfirs.com) presents KFIRS, the AI and software house, to businesses; [arikkfir.dev](https://arikkfir.dev) presents Arik Kfir, consultant, director, manager and engineer; [arikkfir.me](https://arikkfir.me) is Arik's personal site; [art-cbt.com](https://art-cbt.com) presents Adi Kfir's clinic ([its design](docs/website/designs/adi-clinic.mdx)); and [getmaxwell.app](https://getmaxwell.app) presents Maxwell ([its design](docs/website/designs/maxwell.mdx)). [arikkfir.com](https://arikkfir.com) redirects to arikkfir.dev. www.kfirs.com moved here from GitHub Pages in November 2026; the family pages and blog it had then redirect to the home page.

This repository is hosted on Cobranch, and its changes go through Cobranch's branches, jobs and delivery.

## Layout

| Path                     | What it holds                                                                                                                                  |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| `www/site/`              | A directory for each site, of static files with no build step, beside the styles and the scripts they share                                    |
| `www/site/kfirs-com/`    | The pages of `www.kfirs.com`                                                                                                                   |
| `www/site/arikkfir-dev/` | The pages of `arikkfir.dev`                                                                                                                    |
| `www/site/arikkfir-me/`  | The pages of `arikkfir.me`                                                                                                                     |
| `www/site/adi-clinic/`   | The pages of `art-cbt.com`, with a stylesheet, fonts, images and a script of their own                                                         |
| `www/site/maxwell/`      | The pages of `getmaxwell.app`, with a stylesheet, fonts, an icon and a script of their own                                                     |
| `www/site/assets/`       | The logo, the icon and the photo the pages show                                                                                                |
| `www/site/charts/`       | The Helm repository of traefik-google-oidc-auth, kept from GitHub Pages                                                                        |
| `www/Caddyfile`          | How [Caddy](https://caddyserver.com) serves each domain its site on port 8080, and redirects the names that have none                          |
| `www/kustomization.yaml` | What delivery applies to every environment: the Caddy and its ConfigMaps of the sites' files                                                   |
| `www/manifests/`         | The Deployment, Service, PodDisruptionBudget and NetworkPolicy                                                                                 |
| `routes/<environment>/`  | Each environment's HTTPRoutes: production's for `www.kfirs.com`, `kfirs.com` and the other domains, preview's for `<branch>.preview.kfirs.com` |
| `scripts/check_site.py`  | Job `ci/site`'s check: every local link resolves, every file is in a ConfigMap                                                                 |
| `cobranch.yaml`          | The job `main` requires, the delivery environments, and the roots each applies                                                                 |

## Changing the site

Each site is one page, `index.html`, with its Hebrew version, `he.html`, and a `404.html` that repeats its header. The clinic's is the other way round: `index.html` is in Hebrew, and `en.html` in English, and it has a page for each of four topics besides, such as `cbt.html`, with its English version, `cbt-en.html`. Maxwell's is in English alone. `style.css` holds the styles of all but the clinic's and Maxwell's, light and dark; `arikkfir-dev.css` and `arikkfir-me.css` hold what their site changes. A branch's preview serves `www.kfirs.com` at its root, and the others at `/arikkfir-dev/`, `/arikkfir-me/`, `/adi-clinic/` and `/maxwell/`, so a page links to its own site's pages by relative links, and to styles and assets by absolute ones. The sites but Maxwell's share two scripts, `theme.js` and `analytics.js`, and load nothing from other origins but Google Analytics, which `analytics.js` loads once a visitor agrees ([design](docs/website/designs/visit-counting.mdx)). Maxwell's has one of its own, `releases.js`, which reads the versions from Maxwell's public bucket ([design](docs/website/designs/maxwell.mdx)). The Caddyfile's Content-Security-Policy blocks every other origin. A new file goes into the matching ConfigMap's list in `www/kustomization.yaml` (a new directory of pages needs a ConfigMap of its own, with a volume and a mount in the Deployment), or `ci/site` fails. Each ConfigMap holds at most 1 MiB.

Check it locally:

```sh
python3 -I scripts/check_site.py www
docker run --rm -v "$PWD/www/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2.11.7-alpine caddy validate --config /etc/caddy/Caddyfile
```

## Delivery

Every push to `main` that passes `ci/site` is delivered to environment `production`, into namespace `kfirs-website` in the hub's cluster. Cobranch owns that namespace for the environment, and the hub routes `www.kfirs.com`, `kfirs.com` and the other domains to it ([the design](https://cobranch.app/kfirs/infra/blob/main/docs/designs/kfirs-website.mdx)).

## License

Copyright © 2026 [Arik Kfir](https://arikkfir.dev) ([KFIRS](https://kfirs.com)), licensed under the [GNU Affero General Public License, version 3](LICENSE). Whoever passes this on, or a work based on it, keeps the author's attribution in [`NOTICE`](NOTICE). The fonts keep their own, in the `fonts-license.txt` beside them.
