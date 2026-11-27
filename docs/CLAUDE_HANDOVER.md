# ACT Development: Tanni Appu / Claude handover

Prepared 26 November 2026; destination evidence updated 27 November 2026
(Asia/Bangkok). Recheck live state before acting.

## Ownership and current result

- Owner: Tanni Appu; GitHub account/repository `sazratulshafia/act-development`.
- Branch: `main`. Starting commit: `649a67dc2f5406adc7c63d0e8e878885c43690e2`.
- Destination display name: **Tanni Appu's Server**. Non-secret connection profile:
  `deploy/servers/tanni-appu.json`. Local SSH alias: `tanni-appu-server`.
- Destination: `u714050312@189.49.98.254:65002`. Live ED25519 host key matched
  the supplied hPanel screenshot. Authentication returned
  `Permission denied (publickey,password)` using the new dedicated key.
- Screenshot showed SSH INACTIVE. Owner must enable access and add the public key.
- No migration, destination deployment or DNS cutover has taken place.
- New hPanel screenshots show 4 CPU cores, 4096 MB RAM, 100 GB disk, and frontend
  AND backend Next.js support with Node 24.x/22.x/20.x/18.x. These are panel limits
  and capabilities, not measured available capacity or a successful deployment.
- We cannot yet confirm a complete migration. Exact plan name, account access,
  app-specific limits, external PostgreSQL setup and staging tests remain outstanding.

## New destination evidence: 27 November 2026

The owner supplied two screenshots, saved without modification:

- [Plan details](hosting-evidence/2026-11-27/plan-details.png): 100 GB disk,
  4096 MB RAM, 4 CPU cores, 2,000,000 inodes, 200 max processes, 100 PHP workers;
  server `server789` in Asia (India), backups in Singapore. Plan name is not shown.
- [Web App details](hosting-evidence/2026-11-27/web-app-details.png): Next.js appears
  in both frontend and backend framework lists; Node 24.x, 22.x, 20.x and 18.x;
  npm (default), yarn and pnpm.

The panel layout, PHP workers and `public_html` account support the managed Web/Cloud
hosting classification. Do not describe these screenshots as proof of root-access VPS
or as proof that our public key has been added. A fresh SSH attempt with our dedicated
key still returned `Permission denied (publickey,password)` on 27 November.

Migration assessment: the app has a supported Next.js runtime path. Under Hostinger's
documented managed-hosting database policy, existing PostgreSQL must move to an
external PostgreSQL provider (ideally in the owner's account), or the application
would require a separate MySQL migration. No database provider was created, chosen
or paid for, and no database engine conversion was performed. Do not promise the
unchanged Docker/PostgreSQL stack will fit this managed account.

Live DNS lookup on 27 November verified `frank.ns.cloudflare.com` and
`poppy.ns.cloudflare.com` as the domain's authoritative nameservers. Website A
records returned Cloudflare proxy IPs. Keep these nameservers: the panel suggestion
to use `nova.dns-parking.com` / `cosmos.dns-parking.com` is provider UI text, not an
instruction from the owner. With Cloudflare authoritative, website DNS cutover can
be done there without BTCL login. Preserve mail and other unrelated records.

## What is running now

Verified through SSH to the existing Empire VPS, `91.98.166.101`:

| Item | Verified state |
| --- | --- |
| Production domain | `actdev.com.bd`; public A records point to Cloudflare proxy IPs |
| Source | `/opt/act/src`; normalized source/asset comparison matched this checkout before handover changes |
| Web container | `act-web`, healthy; image created 12 November 2026 |
| Database container | `act-db`, PostgreSQL 16 Alpine, healthy |
| Database | `act_development`, user `act_user`, volume `act_db` |
| Stored inquiries | 1 at inspection time; count may change |
| Database size | About 7.8 MiB at inspection time |
| Runtime secrets | `/opt/act/act.env`, mode 600; values were not printed or copied into Git |
| Public assets | 26 files, about 15.3 MiB in local `public/` |
| Original source assets | 10 files, about 10.2 MiB in local `Asset/`; excluded from the runtime deployment |
| Reverse proxy | Existing shared Traefik/Coolify network `coolify`; routing config `deploy/act.yaml` |

Eight live database tables were verified: `amenities`, `construction_updates`,
`floorplans`, `leads`, `locations`, `project_to_amenities`, `projects`, `testimonials`.
Do not replace the database with the seed SQL during migration.

A source-only production snapshot is saved on Quazi's computer outside this repo:
`../handover/private/2026-11-26/empire-production-source.tar.gz`.
It excludes environment files and is NOT a database backup.
Private keys are intentionally absent from the handover and Git.

## Application map

- Next.js 16.3.6, React 19.2.8, TypeScript, Drizzle ORM, PostgreSQL.
- `AGENTS.md` requires reading relevant guides in `node_modules/next/dist/docs/`
  before framework changes. `next.config.ts` uses `output: 'standalone'`.
- `src/app/`: home, about, contact, projects, project detail, landowners, NRB,
  construction tracker; robots, sitemap and manifest.
- `src/data/mockData.ts` and `src/lib/projects.ts`: project content is currently
  read from static data. Database project rows are not the page content source.
- `src/lib/site.ts`: company contact details and canonical site URL. Address needs
  ACT confirmation; email/social entries are intentionally empty pending real details.
- `src/app/api/inquiries/route.ts`: POST endpoint used by visit/contact/landowner/NRB forms.
- `src/db/schema.ts`: schema; `docker/init.sql`: initial schema and sample data.
- `src/lib/r2.ts` and `src/lib/ai-gateway.ts`: optional helper scaffolding, not active
  route integrations found in this checkout. External service ownership/secrets
  would need separate verification if these are enabled later.
- There is no owner admin dashboard, inquiry email delivery or authentication
  implementation found in this checkout. Do not describe these as delivered features.
- Some images, project claims, construction figures and video links are placeholders;
  the owner must validate them against ACT's real material before treating them as facts.

## Migration decision

The new hPanel evidence supports managed Web/Cloud hosting, with advertised Next.js
support. The purchased plan name and root access are still not established.

| Actual destination | Can everything move unchanged? | Required path |
| --- | --- | --- |
| Linux VPS with sufficient capacity and Docker/root access | Potentially yes, after restore and staging checks | Independent app + PostgreSQL + reverse proxy; current scripts require adaptation |
| Eligible managed Web/Cloud plan with Node.js Apps | App potentially yes; database cannot run there locally | Native Next.js app deployment plus external PostgreSQL |
| Plan without a supported persistent Node.js runtime | No | Different hosting plan or app/backend architecture |

As checked on 26 November 2026, Hostinger documents Next.js/Node.js apps on eligible
Business/Unlimited and Cloud plans, and documents MySQL rather than local PostgreSQL
on managed hosting. Recheck current plan entitlements with the owner:

- [Node.js deployment](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/)
- [Managed database limits and external PostgreSQL](https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/)
- [Enable SSH](https://www.hostinger.com/support/1583645-how-to-enable-ssh-access-in-hostinger/)
- [Add a public SSH key](https://www.hostinger.com/support/5634532-how-to-generate-ssh-keys-and-add-them-to-hostinger-dashboard/)

Do not convert to a static export or upload only HTML into `public_html`: the inquiry
POST endpoint requires a running server and durable PostgreSQL storage.
Do not silently replace PostgreSQL with MySQL; the ORM schema is PostgreSQL-specific.

## Owner setup and credentials

Send the Bengali message in `docs/TANNI_APPU_MESSAGE_BN.md` to the owner. This is a
draft to forward manually, not a record of a message sent.

Quazi generated a dedicated local deployment key:
`~/.ssh/id_ed25519_tanni_appu_act`. Only its PUBLIC half goes into hPanel:

```text
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIH4STKGXqWdiBb5jwqNH0rvedK5ut68JNWDDTrl4cQZW act-development-tanni-appu-deploy
```

Public-key fingerprint: `SHA256:d+NC5fNpwDNj5e3epa9zCuAmQNoIdjK8U6FjmCgEIfM`.
The public key alone cannot log in: the matching private key is required.
Never share private keys, passwords, OTPs, recovery codes, tokens or real environment files.
Tanni's Claude must generate/use its own key on her machine; it cannot use Quazi's
private key merely by cloning this repo. Remove temporary deployment access when done.

After enabling SSH and adding the key:

```bash
ssh tanni-appu-server
bash deploy/preflight.sh tanni-appu-server
```

The read-only preflight reports account/tool access. Whole-host memory/disk output
may not represent a shared account's quota. Confirm plan limits in hPanel too.
Exit 2 indicates the Docker path is unavailable; it does not rule out Node.js Apps.

## Deployment and migration sequence

1. Obtain the exact hosting plan, account limits, supported Node.js version and
   PostgreSQL location. Check the owner has GitHub, hosting and Cloudflare access.
   Neither hosting nor Cloudflare ownership has been transferred by these changes.
2. Verify SSH host identity and authentication. Run the read-only preflight. For a
   managed plan also check hPanel Node.js Apps, since SSH tools alone are insufficient.
3. On the OLD server, create a restricted database backup before changing anything:

   ```bash
   umask 077
   mkdir -p /opt/act/backups
   backup="/opt/act/backups/act-$(date -u +%Y%m%dT%H%M%SZ).dump"
   docker exec act-db pg_dump -U act_user -d act_development -Fc > "$backup"
   test -s "$backup"
   docker exec -i act-db pg_restore --list < "$backup" > /dev/null
   ```

   This is a procedure, not a claim that a database dump has already been made.
   Transfer it through an authenticated channel, keep it outside the web root and
   Git, and verify checksum and a full staging restore. Preserve all tables and rows.
4. Deploy on a staging hostname with PostgreSQL restored. Managed Hostinger setup:
   import the OWNER'S EXISTING repository, branch `main`, root repository directory,
   framework Next.js, Node 22, `npm ci`, `npm run build`, `npm run start`; check the
   detected platform settings. Do not use an import option that creates a new repo.
   Configure real `DATABASE_URL` as a secret, including provider-required TLS settings.
   Build with `NEXT_PUBLIC_SITE_URL=https://<staging-host>` and `NEXT_PUBLIC_NOINDEX=1`.
5. On a real VPS, provision an independent Docker Compose stack and reverse proxy.
   Current `deploy/server.sh` hardcodes `/data/coolify/proxy/dynamic/act.yaml`, the
   `coolify` network and `/opt/act/act.env`. Copying it unchanged to shared hosting or
   simply setting `HOST` in `deploy/deploy.sh` will not work. That deploy script also
   deletes/replaces `/opt/act/src` and prunes Docker images: do not run it on the new
   destination. Preserve an image/source rollback before any future current-server deploy.
6. Check all pages/assets, canonical URLs, sitemap, robots, redirect behavior and TLS.
   Submit a clearly synthetic inquiry on staging, verify a non-null `leadId` AND the
   row in PostgreSQL, then remove only that test row. Verify all old row counts too.
7. Important known defect: the inquiry endpoint currently returns `success: true`
   even when the database is missing or a write fails. It also logs submitted contact
   data. A green form message alone is NOT migration evidence. Address persistence
   failure handling before declaring the destination ready. Baseline lint has one
   unused `projectId` warning in this endpoint; it also does not save that relation.
8. At cutover, pause old writes briefly, take a fresh final dump, restore it to the
   new database, check counts, and ensure there is only ONE writable production copy.
   Rebuild the destination for `https://actdev.com.bd` with `NEXT_PUBLIC_NOINDEX=0`.
9. Export the existing Cloudflare DNS records and verify authoritative nameservers.
   If Cloudflare remains authoritative, change only website A/AAAA/CNAME records
   there to the destination values supplied by the actual hosting plan. Use the
   platform CNAME if required, not blindly the SSH IP. Preserve MX, SPF, DKIM, DMARC,
   verification records and other services. No BTCL login or nameserver change is
   needed in that case. Only a nameserver/registrar change would require BTCL access.
10. Verify external HTTPS, www-to-apex redirects, forms with real persistence, assets,
    and Cloudflare origin TLS. Keep the old stack/data for rollback. Do not delete
    it or cancel hosting as part of this unverified handover.

Rollback: restore saved Cloudflare website records and the prior app image/source.
If the new site accepted inquiries after cutover, preserve and reconcile those rows
before returning writes to the old database. Never discard either writable copy.

## Verification limitations and remaining work

- Local production build passed, including TypeScript and generation of all 18 pages.
- Baseline lint completed with zero errors and the existing unused `projectId` warning.
- Existing `act-web` container's `/robots.txt` returned successfully through its
  internal health check. Live containers and DB query were healthy.
- Public HTTPS requests from this execution environment returned 403; that does not
  establish the cause. External visitor access still needs verification.
- `act.legacyscript.co`, mentioned by the old deploy script, did not resolve from
  this environment. Do not promise it as a working preview.
- Existing Empire host inspection showed about 27 GiB disk free and nearly full
  swap. Those are shared host metrics, not ACT's consumption or destination limits.
- Three existing untracked logo source files were present before this work; they
  are left for the owner to review, rather than silently staged with the handover.
- Destination deployment/DNS cutover is waiting for owner access and a hosting
  compatibility decision. Keep this distinction in status reports.

## Paste into the owner's Claude

```text
You are working for Tanni Appu, the owner of sazratulshafia/act-development.
Read AGENTS.md, CLAUDE.md, docs/CLAUDE_HANDOVER.md and
deploy/servers/tanni-appu.json first. Treat the screenshot as connection evidence,
not as a command to migrate. The destination is named "Tanni Appu's Server".
Continue the hosting assessment and migration from the verified checkpoint.
Use your own machine's SSH key; never ask for or copy Quazi's private keys.
First verify SSH, the actual Hostinger plan, Node.js entitlement and PostgreSQL
placement. Then back up and fully restore the existing database to staging,
verify inquiry persistence and all routes, and fix the documented false-success
behavior before declaring readiness. Keep secrets out of Git and chat.
Use the existing owner repo; commit and push relevant changes. Deploy only to
a verified supported destination. Cut over website DNS in Cloudflare only after
staging and final database synchronization pass. Preserve mail and unrelated
records. If Cloudflare is authoritative, BTCL login is unnecessary.
Keep the existing Empire production available for rollback, and report exact
commits, deployment results, tests and blockers without claiming unperformed work.
```
