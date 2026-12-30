# Etapa 6 — Confiabilidade

## Objetivo

Tornar o fluxo tolerante a mensagens duplicadas, falhas temporárias e indisponibilidade de consumidores.

## Entregas

- Idempotência por `event_id` nos consumers.
- Transactional Outbox para persistir dados e eventos na mesma transação.
- Retry com limite e backoff.
- Dead Letter Queue (DLQ) para mensagens não processáveis.
- Testes de duplicidade, reprocessamento e indisponibilidade.

## Critério de conclusão

Falhas e mensagens repetidas não produzem efeitos duplicados indevidos, e mensagens problemáticas podem ser inspecionadas e tratadas.
