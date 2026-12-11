# CMS React frontend

This React/Vite app lives next to `CMS_BACKEND` in the same Git repository. It connects to the CMS API to check health, sign in, list collections, fetch records, and sign out.

## Local development

1. Start PostgreSQL, apply the backend Prisma migrations, and start the CMS API at `http://localhost:4000`.
2. From `CMS_FRONTEND`, run `pnpm install` and `pnpm dev`.
3. Open `http://localhost:5173`.

Vite proxies `/api` and `/health` to the backend during local development, so browser requests share the frontend origin. The app uses the API's HTTP-only cookie and does not store access tokens. To connect directly to another API origin, set `VITE_API_BASE_URL` (see `.env.example`) and allow the frontend origin in the backend's CORS configuration.

Accounts need `collections.read` to list collections and `read:content` to fetch records. You can enter a collection slug manually if your account cannot list collections.

## Checks

```bash
pnpm test
pnpm build
```

The repository's GitHub Actions workflow runs both commands on pushes and pull requests.
