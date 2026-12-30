# Etapa 1 — Estrutura inicial

## Objetivo

Estabelecer o monorepo, os quatro serviços NestJS e a infraestrutura local mínima.

## Entregas

- Workspace pnpm e configuração TypeScript.
- API Gateway, Product, Order e Payment Services iniciando com `/health`.
- Dockerfile independente para cada serviço.
- Docker Compose com PostgreSQL, MongoDB e healthchecks.

## Status

Concluída na estrutura atual do repositório. Antes de iniciar a Etapa 2, manter o comando `corepack pnpm build` funcionando e validar a inicialização da stack.

## Critério de conclusão

Todos os serviços iniciam corretamente de forma local e via Docker Compose.
