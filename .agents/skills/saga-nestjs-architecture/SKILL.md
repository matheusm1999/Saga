---
name: saga-nestjs-architecture
description: Guide the Saga project's NestJS architecture using Entity, Repository, Service, Controller, DTO, and enum conventions. Use when creating or reorganizing service features, deciding where classes belong, designing API contracts, or preparing the later migration to hexagonal architecture.
---

# Saga NestJS Architecture

## Current convention

Keep the implementation close to the conventional NestJS structure while the project is in the basic functionality stages:

```text
<feature>/
├── controller/
├── dto/
├── entity/
│   └── enums/
├── repository/
├── service/
│   └── <feature>.service.ts
└── <feature>.module.ts
```

Use one domain concept per class file. For example, `Order` belongs in `entity/order.entity.ts` and `OrderItem` belongs in `entity/order-item.entity.ts`.

Put each enum in its own file under `entity/enums/`, such as `order-status.enum.ts`.

Put application services in the feature's `service/` directory, even when there is
only one service. This keeps controllers, repositories, and orchestration services
visually separated and gives the feature room to grow without leaving service files
at the feature root. For example, use `orders/service/orders.service.ts` and
`orders/service/order-integrations.service.ts`.

## Responsibilities

- Entity: represent the domain data. Entities may remain anemic at this stage.
- DTO: define input and output API contracts. Do not expose entities directly from controllers.
- Controller: handle HTTP concerns and map entities to response DTOs.
- Service: coordinate application operations and basic business rules.
- Repository: handle persistence and map database records to entities.
- Module: compose the feature's controller and providers and export only what other modules need.

Use explicit TypeScript types. Avoid `unknown` for project DTOs and service methods when the expected shape is known.

## Mapping rule

Keep these representations separate:

```text
HTTP request → Input DTO → Service → Entity → Repository → Database
Database → Repository → Entity → Response DTO → HTTP response
```

Persistence rows/documents are not domain entities, and domain entities are not API response objects.

## Scope control

Do not introduce full hexagonal architecture, ports, adapters, or use-case classes prematurely. First keep the NestJS structure understandable and working.

When the project reaches the hexagonal architecture stage, compare the structure explicitly:

- move domain entities out of NestJS-specific modules;
- define repository ports/interfaces near the domain or application layer;
- move PostgreSQL/Mongo implementations to infrastructure adapters;
- replace orchestration services with application use cases where appropriate;
- keep controllers as inbound adapters and persistence implementations as outbound adapters.

Prefer incremental migrations so the before-and-after architectural differences remain visible for study.
