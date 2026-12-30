# Mini E-commerce

Projeto didático para estudar, de forma incremental, microsserviços e padrões de sistemas distribuídos.

## Etapa atual

A Etapa 1 cria o monorepo, os quatro serviços mínimos e a infraestrutura local de PostgreSQL e MongoDB. Os serviços expõem apenas `/health`; as funcionalidades de negócio começam na Etapa 2. Os quatro serviços usam NestJS nesta primeira versão, inclusive o Payment Service, para manter a infraestrutura HTTP uniforme.

## Pré-requisitos

- Node.js 22+
- Docker Desktop
- Corepack habilitado (o projeto fixa `pnpm@12.31.0` no `package.json`)

## Executar localmente

```bash
cp .env.example .env # ajuste a senha local antes de usar
corepack pnpm install
corepack pnpm build
docker compose up --build
```

O Docker Compose lê as credenciais locais do arquivo `.env`, que não deve ser
versionado. O `.env.example` contém apenas valores de demonstração; troque a
senha antes de iniciar e mantenha-a simples (sem caracteres reservados de URL).
As portas publicadas pelo Compose ficam acessíveis apenas pelo próprio
computador. Esta configuração é para desenvolvimento local, não produção.
Se os volumes do banco já tiverem sido inicializados, alterar essa senha no
`.env` não altera a senha armazenada no banco; mantenha a senha existente ou
faça a rotação no próprio banco.

Healthchecks:

- Gateway: http://localhost:3000/health
- Products: http://localhost:3001/health
- Orders: http://localhost:3002/health
- Payments: http://localhost:3003/health

Para parar os containers, use `docker compose down`. Os dados dos bancos permanecem nos volumes nomeados até `docker compose down -v`.

## Estrutura

```text
apps/
├── api-gateway/       # entrada HTTP externa
├── product-service/   # catálogo de produtos
├── order-service/     # pedidos
└── payment-service/   # pagamentos simulados
docs/
└── decisions/         # ADRs
infrastructure/
└── docker/            # arquivos auxiliares de infraestrutura
```

Consulte [PROJECT_GUIDE.md](./PROJECT_GUIDE.md) para o roteiro completo.
