# Elevate build of Baserow

Baserow themed for Elevate Psych Services, for Katie's tax reconciliation
records. Everything Elevate-specific lives in this `elevate/` folder; no file of
Baserow's own is edited, so new Baserow releases merge without conflicts.

## Branches

- `develop`: an untouched copy of Baserow's `develop`. GitHub's **Sync fork**
  button keeps it current. Don't commit here.
- `elevate`: a Baserow release tag plus this folder. Build and run from here.

## Keeping up with Baserow

```sh
git checkout elevate
elevate/sync-upstream.sh          # merges the newest release tag, e.g. 3.0.4
git push origin elevate
docker compose -f elevate/docker-compose.yml up -d --build
```

The script merges a release tag (not `develop`, which is unreleased work) and
bumps `BASEROW_VERSION` in the Dockerfile so the backend image and the rebuilt
frontend are the same release. Back up the `baserow_data` volume before
upgrading; Baserow runs its database migrations on start.

## Build and run

```sh
docker compose -f elevate/docker-compose.yml up -d --build
# open http://localhost:8080 and create the first (admin) account
```

The image is the official `baserow/baserow` release with its web-frontend
rebuilt to add the theme module. Both halves run with `BASEROW_OSS_ONLY=1`, so
only the MIT-licensed open source edition is used; the `premium/` and
`enterprise/` code is neither built into the frontend nor loaded by the backend.

## What the theme changes

| Part | How | File |
| --- | --- | --- |
| Colours | Baserow's palette variables are `!default`; ours are defined first | `web-frontend/modules/elevate_theme/assets/scss/_overrides.scss` |
| Logo | Baserow's plugin logo hook (`getLogoComponent`) | `components/ElevateLogo.vue`, `static/img/logo.png` |
| Collapsed sidebar icon | Vite alias for `logoOnly.svg` | `module.js`, `static/img/logo-mark.png` |
| Favicon and tab title | Replaces core's keyed favicon links and title | `module.js`, `public/elevate/` |

Colours were sampled from elevate-psych.com on 1 Jan 2027: logo orange
`#ff683c`, sun amber `#ffb152`, coral `#f08e80`, navy `#0b0d63`, cream `#fdf0e6`.
The logo PNG was cut from the website's header; swap in the original logo file
at the same path if you have it.

Known quirk: single select option colours named "blue" now show in the accent
colour, because Baserow builds that swatch from the same palette.

## Don't put here

This repository is public. Keep tokens, `.env` files, database dumps and any
client or financial data out of it.
