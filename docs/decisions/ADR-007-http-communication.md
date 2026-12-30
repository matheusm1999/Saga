# ADR-007: Comunicacao HTTP sincrona na etapa 2

## Contexto

As funcionalidades basicas precisam formar um primeiro fluxo de compra completo antes da introducao de Kafka e Saga.

## Decisao

O API Gateway encaminha as requisicoes HTTP para Product, Order e Payment Services. O Order Service coordena o fluxo sincrono: consulta o produto para obter o preco atual, cria o pedido como `PENDING`, solicita o pagamento e atualiza o pedido para `CONFIRMED` ou `CANCELED`.

O preco nao e aceito no payload de criacao do pedido. Ele e obtido do Product Service, evitando que o cliente altere o valor cobrado.

## Alternativas consideradas

- Fazer o Gateway coordenar o fluxo: rejeitado porque colocaria regra de negocio no ponto de entrada.
- Usar Kafka nesta etapa: rejeitado porque anteciparia a etapa 4 e dificultaria observar o primeiro fluxo sincrono.
- Compartilhar uma biblioteca de clientes HTTP: rejeitado por enquanto para manter os servicos independentes e evitar um pacote compartilhado prematuro.

## Consequencias

Positivas: fluxo simples de observar, contratos HTTP explicitos e precificacao controlada pelo Product Service.

Negativas: o fluxo depende da disponibilidade imediata dos tres servicos, nao possui retry, timeout dedicado ou consistencia distribuida. Essas preocupacoes ficam para as etapas de confiabilidade e mensageria.
