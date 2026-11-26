# ACT Development

Repository owner: [sazratulshafia](https://github.com/sazratulshafia) (Tanni Appu).

Start with [the owner and Claude handover](docs/CLAUDE_HANDOVER.md) for the
application map, verified production state, migration assessment and next steps.
The requested destination is saved as **Tanni Appu's Server** in
[`deploy/servers/tanni-appu.json`](deploy/servers/tanni-appu.json).
Authentication and hosting capacity must be verified before migration.

Current production runs on the Empire VPS with Docker, PostgreSQL and Traefik.
`deploy/deploy.sh` is specific to that environment; changing its host alone is
not a supported migration. Use `bash deploy/preflight.sh tanni-appu-server`
for a read-only destination inventory after SSH access is enabled.

## Getting Started

Install dependencies, copy the local configuration and start PostgreSQL:

```bash
npm ci
cp .env.example .env.local
npm run db:up
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
The sample database password is for local development only. Read `AGENTS.md`
before changing framework code. Project pages currently use `src/data/mockData.ts`;
inquiries are stored in PostgreSQL.

```bash
npm run lint
npm run build
```

Never commit real environment files, private keys, database dumps or inquiry exports.
Use the handover for production deployment and rollback procedures.
