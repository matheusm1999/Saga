# Etapa 5 — Saga

## Objetivo

Coordenar o ciclo de vida do pedido por coreografia de eventos e compensar falhas de pagamento.

## Entregas

- Fluxo de aprovação que confirma o pedido.
- Fluxo de rejeição que cancela o pedido.
- Evento e ação de compensação claramente definidos.
- Diagrama e documentação do fluxo de estados.
- Experimento posterior de orquestração, sem substituir a coreografia desta etapa.

## Critério de conclusão

O pedido termina CONFIRMED ou CANCELED de acordo com o resultado do pagamento, sem depender de transação distribuída.
