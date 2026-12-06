<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Frontend domain folders

Keep frontend logic grouped by domain and expose public APIs through `index.ts` barrels:

- `hooks/common` and `hooks/building`
- `lib/config`, `lib/i18n`, and `lib/utils`
- `store/auth`, `store/building`, and `store/ui`
- `types/auth` and `types/building`
- `services/http`, `services/api/<domain>`, and `services/realtime`

Update the domain and root barrels when moving or adding public exports. Prefer importing these APIs through the root barrels (`@/hooks`, `@/lib`, `@/store`, and `@/types`) from app and component code.

Keep the public landing page in `app/(marketing)/` with isolated UI under `components/landing/`. Dashboard operations belong to `app/(dashboard)/`, with the overview at `/overview`; do not mount dashboard realtime services on public routes.
