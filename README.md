# KFIRS website

[www.kfirs.com](https://www.kfirs.com): Arik Kfir and KFIRS, the software house, for prospective clients. One static page, served by Caddy. The site moved here from GitHub Pages in November 2026; the family pages and blog it had then redirect to the home page.

This repository is hosted on Cobranch, and its changes go through Cobranch's branches, jobs and delivery.

## Layout

| Path                     | What it holds                                                                                                   |
|--------------------------|-----------------------------------------------------------------------------------------------------------------|
| `www/site/`              | The pages, as static files: no build step, one script                                                           |
| `www/site/assets/`       | The logo the pages show                                                                                         |
| `www/site/charts/`       | The Helm repository of traefik-google-oidc-auth, kept from GitHub Pages                                         |
| `www/Caddyfile`          | How [Caddy](https://caddyserver.com) serves the site on port 8080, and redirects `kfirs.com` to `www.kfirs.com` |
| `www/kustomization.yaml` | What delivery applies to every environment: the Caddy and its ConfigMaps of the site's files                    |
| `www/manifests/`         | The Deployment, Service, PodDisruptionBudget and NetworkPolicy                                                  |
| `routes/<environment>/`  | Each environment's HTTPRoute: production's for `www.kfirs.com` and `kfirs.com`, preview's for `<branch>.preview.kfirs.com` |
| `scripts/check_site.py`  | Job `ci/site`'s check: every local link resolves, every file is in a ConfigMap                                  |
| `cobranch.yaml`          | The job `main` requires, the delivery environments, and the roots each applies                                  |

## Changing the site

Edit the pages under `www/site/`: `index.html` is the whole site, `404.html` repeats its header, and `style.css` holds every style, light and dark. The site runs no scripts and loads nothing from other origins, which the Caddyfile's Content-Security-Policy enforces. A new file goes into the matching ConfigMap's list in `www/kustomization.yaml` (a page under a directory also needs an `items` path in the Deployment's `pages` volume), or `ci/site` fails. Each ConfigMap holds at most 1 MiB.

Check it locally:

```sh
python3 -I scripts/check_site.py www
docker run --rm -v "$PWD/www/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2.11.7-alpine caddy validate --config /etc/caddy/Caddyfile
```

## Delivery

Every push to `main` that passes `ci/site` is delivered to environment `production`, into namespace `kfirs-website` in the hub's cluster. Cobranch owns that namespace for the environment, and the hub routes `www.kfirs.com` and `kfirs.com` to it.
