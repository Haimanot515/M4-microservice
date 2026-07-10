# taye-backend-m4-microservices

## M4 — Advanced Microservices

Scope: shared DTO library/package, gateway aggregation, timeout & partial-failure handling, prep for containerization.

## 1. Architecture

```
taye-backend-m4-microservices/
├── packages/
│   └── shared-dto/                  # Single source of truth for cross-service types
│       └── src/
│           ├── product.dto.ts       # ProductDto, GetProductsResponse
│           ├── order.dto.ts         # OrderDto, GetOrdersResponse
│           ├── message-patterns.ts  # MessagePattern enum, ServiceToken enum
│           └── service-result.ts    # ServiceResult<T> — the partial-failure envelope
├── apps/
│   ├── products-service/            # NestJS TCP microservice (port 4001)
│   ├── orders-service/              # NestJS TCP microservice (port 4002)
│   └── gateway/                     # HTTP entrypoint (port 3000) — aggregates both
├── docker-compose.yml               # Containerization prep (draft — polished in M5)
└── package.json                     # npm workspaces root
```

**Why a shared DTO package instead of copy-pasting interfaces into each service?**
Both the gateway and the services import the exact same `ProductDto`, `OrderDto`, and `MessagePattern` values from `shared-dto`. If a field is renamed, TypeScript breaks the build everywhere it's used instead of failing silently at runtime because the gateway and a service drifted out of sync.

## 2. Timeout & Partial-Failure Handling (the core of this milestone)

Look at `apps/gateway/src/aggregation/aggregation.service.ts`. Every downstream call goes through `callWithResilience()`, which:
1. Applies a hard **2-second timeout** (`rxjs` `timeout()` operator) — a slow service can't hang the whole request.
2. **Catches errors** (including timeouts) and converts them into a `ServiceResult<T>` with `ok: false` instead of throwing.
3. Wraps successes the same way, with `ok: true`.

`GET /dashboard` then uses `forkJoin` to call `products-service` and `orders-service` **in parallel**. Because each stream already handled its own errors, one service being down or slow never takes the other down with it — you get a `200 OK` with one section marked `ok: false` and an error message, instead of the whole endpoint failing.

Example response when orders-service times out:
```json
{
  "products": { "service": "products-service", "ok": true, "data": { "products": [...] }, "durationMs": 210 },
  "orders":   { "service": "orders-service", "ok": false, "data": null, "error": "Timed out after 2000ms", "durationMs": 2001 }
}
```

Both `products-service` and `orders-service` include a small chance of simulated latency/failure specifically so you can see this behavior live during a demo — check the comments in each controller.

## 3. Running Locally (no Docker)

```bash
npm install
npm run build --workspace=shared-dto   # build the shared package first
cp .env.example .env

# in 3 separate terminals, or:
npm run start:all
```

Then hit:
- `http://localhost:3000/dashboard` — aggregated response
- `http://localhost:3000/api` — Swagger docs for the gateway

## 4. Containerization Prep (this milestone) vs Full Delivery (M5)

`docker-compose.yml` here proves the three services build as containers and reach each other over a Docker network (`products-service`, `orders-service` hostnames resolve via Docker DNS). This is intentionally a draft:

```bash
docker compose up --build
```

The final, polished container delivery — with Postgres/Redis/RabbitMQ, a finished README, and demo package — is M5 scope (see the `taye-backend-m5-delivery` project).

## 5. Adding a Third Microservice Later

1. Add DTOs/message patterns to `packages/shared-dto/src`.
2. Copy `apps/orders-service` as a template — same `main.ts` (TCP bootstrap), same message-pattern controller shape.
3. Register a new `ClientProxy` token in `apps/gateway/src/app.module.ts`.
4. Add it to `AggregationService.getDashboard()` (or a new endpoint) using the same `callWithResilience()` wrapper — timeout/partial-failure handling comes for free.
