# Repository Guidelines

## Project Structure & Module Organization

This is a pnpm workspace monorepo (`pnpm-workspace.yaml`). Each service is an independent NestJS application with its own `package.json`, `tsconfig.json`, `Dockerfile`, and `src/` entry point:

- `apps/api-gateway/` — HTTP entry point.
- `apps/product-service/` — product/catalog service.
- `apps/order-service/` — order service.
- `apps/payment-service/` — simulated payment service.
- `docs/` — architecture notes and ADRs.
- `docker-compose.yml` — local services plus PostgreSQL and MongoDB.

Keep application code in the relevant `apps/<service>/src/` directory. Build output goes to `dist/` and must not be committed.

## Build, Test, and Development Commands

Use Node.js 22+ and Corepack with pinned pnpm.

```bash
corepack pnpm install                 # install workspace dependencies
corepack pnpm build                   # compile every workspace
corepack pnpm test                    # run Jest in every workspace
corepack pnpm dev:gateway             # watch the API Gateway
corepack pnpm --filter order-service dev # watch one service
docker compose up --build             # build and run the full local stack
docker compose down                   # stop containers; retain named volumes
```

The services expose health endpoints on ports 3000–3003. Use `docker compose down -v` only when intentionally clearing local database data.

## Coding Style & Naming Conventions

Write TypeScript with strict mode enabled, ES2022 targets, two-space indentation, and semicolons. Follow NestJS conventions: PascalCase for classes/modules/controllers, camelCase for methods and variables, and kebab-case for service directories (for example, `product-service`). Keep imports explicit and place files under the service that owns the behavior. No repository-wide formatter or linter is configured currently; ensure `corepack pnpm build` passes before submitting changes.

## Testing Guidelines

Jest is the configured test runner (`jest --passWithNoTests`). Add tests beside the owning service using `*.spec.ts` naming, and cover controllers, service logic, and integration boundaries as they are introduced. Run `corepack pnpm test`; new behavior should include meaningful tests rather than relying on the current no-tests pass-through.

## Commit & Pull Request Guidelines

No Git history is available in this checkout to establish an existing commit convention. Use short, imperative messages such as `Add product health endpoint` or `Fix order database config`. Keep commits focused. Pull requests should explain the change, identify affected services, link the relevant issue or ADR when applicable, include test/build results, and include screenshots or request examples for HTTP/API changes.

## Security & Configuration

Do not commit secrets or local `.env` files. Use environment variables for ports and database URLs; review `docker-compose.yml` before changing credentials, ports, volumes, or service dependencies.

## Aditional Infos

This project is meant to be for study purposes. For the full scope, check: `PROJECT_GUIDE.md`. We will implement one step at a time, discussing the benefits, drawbacks and trade offs like in a senior software developer/archicteture/system design interview.
