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
| Login logo size | One small rule after Baserow's styles | `assets/scss/_components.scss` |
| Collapsed sidebar icon | Vite alias for `logoOnly.svg` | `module.js`, `static/img/logo-mark.png` |
| Favicon and tab title | Replaces core's keyed favicon links and title | `module.js`, `public/elevate/` |

Colours were sampled from elevate-psych.com on 1 Jan 2027: logo orange
`#ff683c`, sun amber `#ffb152`, coral `#f08e80`, navy `#0b0d63`, cream `#fdf0e6`.
The logo PNG was cut from the website's header and laid out on one line so it
reads at Baserow's small logo height; swap in an original one-line logo file at
the same path if you have one.

Known quirk: single select option colours named "blue" now show in the accent
colour, because Baserow builds that swatch from the same palette.

## Secrets (this repository is public)

- Tokens live only in `elevate/.env`, which git ignores. `elevate/.env.example`
  shows the names with empty values. Compose files read `${TUNNEL_TOKEN}` from
  it; no file in the repository holds a real value.
- Run `git config core.hooksPath elevate/hooks` once per clone. The pre-commit
  hook runs gitleaks on staged changes and refuses any `.env` file.
- `.github/workflows/elevate-secret-scan.yml` runs gitleaks on every push to
  `elevate`. Forks start with Actions off: enable it under the Actions tab, and
  disable Baserow's own workflows there (CI, daily tests, project workflows) so
  they don't run on your fork.
- GitHub's secret scanning with push protection is a second net: check it's on
  in Settings > Code security.
- Keep database dumps and any client or financial data out of the repository
  too. If a token is ever pushed, revoke it first; removing the commit is not
  enough.

## Login and remote access

Baserow's own email and password login, behind a Cloudflare tunnel with
Cloudflare Access limited to Katie's Google account. Steps: `CLOUDFLARE.md`.
