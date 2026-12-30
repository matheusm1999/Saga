# Etapa 4 — Kafka

## Objetivo

Substituir a comunicação síncrona entre pedidos e pagamentos por processamento assíncrono orientado a eventos.

## Ordem de implementação

1. Adicionar Kafka à infraestrutura local.
2. Definir e documentar tópicos, chaves, payloads e versões dos eventos.
3. Implementar producer no Order Service e consumer no Payment Service.
4. Publicar o resultado do pagamento em um evento próprio.
5. Adaptar o fluxo para acompanhar o processamento assíncrono.

## Critério de conclusão

Um pedido publica `OrderCreated`, o Payment Service o consome e o resultado é publicado sem chamada síncrona direta entre os serviços.
