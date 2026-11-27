# KFIRS website

The family's website, [www.kfirs.com](https://www.kfirs.com): who we are, and a blog. It moved here from GitHub Pages in November 2026, with the same pages and photos, as plain static files instead of Jekyll.

This repository is hosted on Cobranch, and its changes go through Cobranch's branches, jobs and delivery.

## Layout

| Path                     | What it holds                                                                                                   |
|--------------------------|-----------------------------------------------------------------------------------------------------------------|
| `www/site/`              | The pages, as static files: no build step, no scripts                                                           |
| `www/site/assets/`       | The photos and icons the pages show                                                                             |
| `www/site/charts/`       | The Helm repository of traefik-google-oidc-auth, kept from GitHub Pages                                         |
| `www/Caddyfile`          | How [Caddy](https://caddyserver.com) serves the site on port 8080, and redirects `kfirs.com` to `www.kfirs.com` |
| `www/kustomization.yaml` | What delivery applies: the Caddy, its ConfigMaps of the site's files, and the route                             |
| `www/manifests/`         | The Deployment, Service, PodDisruptionBudget, NetworkPolicy and HTTPRoute                                       |
| `scripts/check_site.py`  | Job `ci/site`'s check: every local link resolves, every file is in a ConfigMap                                  |
| `cobranch.yaml`          | The job `main` requires, and where delivery applies `www/`                                                      |

## Changing the site

Edit the pages under `www/site/`; the header, photo strip and footer are repeated in each page. A new file goes into the matching ConfigMap's list in `www/kustomization.yaml` (a page under a directory also needs its path in the Deployment's `pages` volume), or `ci/site` fails. Each ConfigMap holds at most 1 MiB, so keep photos small: about 400 px wide for the strip, 640 px for the cards.

Check it locally:

```sh
python3 -I scripts/check_site.py www
docker run --rm -v "$PWD/www/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2.11.7-alpine caddy validate --config /etc/caddy/Caddyfile
```

## Delivery

Every push to `main` that passes `ci/site` is delivered to target `production`: namespace `kfirs-website` of the hub, which serves it at `www.kfirs.com` and `kfirs.com`.
