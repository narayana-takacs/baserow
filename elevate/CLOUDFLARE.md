# Cloudflare tunnel and Access for Katie

Two locks on the door: Cloudflare Access lets only Katie's Google account reach
the page at all, and Baserow's own email and password login sits behind it.
Nothing here changes Baserow's code. All of these steps are in your Cloudflare
account; no token or email address goes into this repository.

## 1. Tunnel

1. Cloudflare dashboard > Zero Trust > Networks > Tunnels > Create a tunnel >
   Cloudflared. Name it, e.g. `elevate-baserow`.
2. On the install step pick Docker and copy the token from the command shown
   (the long string after `--token`). Put it in `elevate/.env` as
   `TUNNEL_TOKEN`.
3. Public hostname: pick the subdomain Katie will use (e.g.
   `records.yourdomain`), service type `HTTP`, URL `baserow:80`. Put the same
   address in `elevate/.env` as `BASEROW_PUBLIC_URL` (with `https://`).

## 2. Access policy (Google)

1. Zero Trust > Settings > Authentication > Login methods > Add new > Google,
   and follow its steps to create the Google OAuth client.
2. Zero Trust > Access > Applications > Add an application > Self-hosted.
   Application domain: the hostname from step 1.3. Identity providers: Google
   only (untick one-time PIN if you don't want it as a fallback).
3. Add a policy: Action `Allow`, Include `Emails` = Katie's Google address
   (add yours too if you want to get in). Session duration: 24 hours or so.
4. Save, then open the hostname in a private window: you should see
   Cloudflare's Google sign-in first, then Baserow's login.

## 3. Start it

```sh
docker compose --env-file elevate/.env \
  -f elevate/docker-compose.yml -f elevate/docker-compose.cloudflare.yml \
  up -d --build
```

## 4. Baserow accounts

1. Open the hostname and create the first account: it becomes the admin.
2. Create Katie's account (or have her sign up), then in Admin > Settings turn
   off "Allow creating new accounts" so nobody else can register.

## Notes

- The reconciliation server (shared-services) should talk to Baserow on the
  home network (`http://baserow` in the same compose project, or
  `http://127.0.0.1:8080` on the same machine), not through the tunnel, because
  Access would refuse its API token. If it must go through the tunnel, create
  an Access service token and add a `Service Auth` policy for it.
- Baserow's shared view and form links are behind Access too, so they only work
  for the allowed accounts. That suits private records.
- Back up the `baserow_data` volume before each upgrade.
