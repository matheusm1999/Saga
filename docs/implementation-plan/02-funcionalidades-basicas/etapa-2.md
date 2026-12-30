# Etapa 2 — Funcionalidades básicas

## Objetivo

Construir o primeiro fluxo de negócio completo, ainda síncrono, para criar e processar uma compra.

## Ordem de implementação

1. Criar o CRUD de produtos no Product Service, usando MongoDB.
2. Implementar a criação e consulta de pedidos no Order Service, usando PostgreSQL.
3. Implementar o pagamento simulado no Payment Service, com resultado controlável para testes.
4. Adicionar comunicação HTTP entre Gateway, Order, Product e Payment Services.
5. Validar o fluxo completo: consultar produto, criar pedido PENDING, processar pagamento e retornar o resultado.

## Regras

## Progresso

### Product Service — concluído

O CRUD inicial está implementado com MongoDB e desativação lógica:

- `POST /products` — cria produto com `name`, `description` e `price`.
- `GET /products` — lista somente produtos ativos.
- `GET /products/:id` — consulta um produto por ObjectId.
- `PATCH /products/:id` — atualiza campos permitidos e `active`.
- `DELETE /products/:id` — define `active=false`, sem remover o documento.

O serviço usa `MONGODB_URI` para a conexão; no Compose, o valor é `mongodb://mongodb:27017`. O documento MongoDB mantém `createdAt` e `updatedAt`.

Exemplo de criação:

```json
{
  "name": "Keyboard",
  "description": "Mechanical keyboard",
  "price": 199.9
}
```

Manter os serviços simples nesta etapa. Não introduzir Kafka, Saga, Redis ou arquitetura hexagonal antes da conclusão. Documentar endpoints, payloads, estados e variáveis de ambiente.

### Payment Service — concluído

O pagamento simulado está persistido em um PostgreSQL próprio do serviço:

- `POST /payments` — cria um pagamento com `orderId`, `amount` e `outcome` (`APPROVED` ou `REJECTED`).
- `GET /payments/:id` — consulta o resultado persistido.

O resultado é controlado pelo campo `outcome`, permitindo simular os fluxos de aprovação e rejeição.

## Critério de conclusão

Uma compra completa funciona de maneira síncrona, com persistência e tratamento básico de erros.
