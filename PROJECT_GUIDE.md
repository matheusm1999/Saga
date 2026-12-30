Mini E-commerce — Guia de Implementação

1. Objetivo do projeto

Desenvolver uma aplicação de e-commerce extremamente simplificada, com foco no estudo e na aplicação prática de conceitos de arquitetura de software e sistemas distribuídos.

O projeto não tem como objetivo criar um e-commerce completo, mas sim proporcionar um ambiente controlado para experimentar conceitos utilizados em sistemas reais.

O desenvolvimento deverá acontecer de maneira incremental. Cada etapa deve deixar a aplicação funcional antes de introduzir novos conceitos.

Regra principal: priorizar simplicidade, clareza arquitetural e aprendizado. Não adicionar funcionalidades ou tecnologias que não contribuam diretamente para os objetivos de estudo.

2. Conceitos que devem ser estudados

O projeto deverá contemplar os seguintes conceitos:

Microsserviços.
Arquitetura Hexagonal (Ports and Adapters).
Event-Driven Architecture.
Apache Kafka.
Saga Pattern (Coreografia e Orquestração).
Transactional Outbox.
Idempotência.
Retry e Dead Letter Queue (DLQ).
Consistência eventual.
PostgreSQL e MongoDB.
Database Migrations.
Read Replicas.
Redis e Cache-Aside.
Docker e Docker Compose.
Kubernetes. 3. Tecnologias
Backend
Node.js.
TypeScript.
NestJS.
Hono.
pnpm Workspaces.
Bancos de dados
PostgreSQL: pedidos e pagamentos.
MongoDB: produtos.
Redis: cache.
Mensageria
Apache Kafka.
Kafka UI para visualização e gerenciamento dos tópicos.
Infraestrutura
Docker.
Docker Compose.
Kubernetes (etapa posterior).
Testes
Vitest ou Jest.
Testes unitários.
Testes de integração.
Testes de cenários distribuídos.
Migrations
Knex para migrations PostgreSQL.
Scripts versionados para alterações no MongoDB.

Diretriz: evitar adicionar bibliotecas sem necessidade. Justificar a escolha de dependências importantes.

4. Arquitetura da aplicação

A aplicação será dividida nos seguintes serviços:

4.1. API Gateway

Responsabilidade: receber as requisições HTTP externas e encaminhá-las aos microsserviços.

Responsabilidades:

Centralizar os pontos de entrada HTTP.
Encaminhar requisições para os serviços correspondentes.
Padronizar respostas e tratamento básico de erros.

Restrição: não deverá conter regras de negócio.

4.2. Product Service

Tecnologias: NestJS + MongoDB + Redis.

Responsável pelo gerenciamento e consulta de produtos.

Funcionalidades:

Cadastrar produto.
Consultar produto por ID.
Listar produtos.
Atualizar produto.
Desativar produto.

Conceitos aplicados:

Arquitetura Hexagonal.
MongoDB.
Cache-Aside.
Redis TTL.
Invalidação de cache.

Modelo inicial de produto:

json
{
"\_id": "uuid",
"name": "Mechanical Keyboard",
"description": "Mechanical keyboard",
"price": 199.90,
"active": true,
"createdAt": "2026-12-24T12:00:00Z",
"updatedAt": "2026-12-24T12:00:00Z"
}

4.3. Order Service

Tecnologias: NestJS + PostgreSQL.

Responsável pela criação e gerenciamento dos pedidos.

Funcionalidades:

Criar pedido.
Consultar pedido.
Listar pedidos.
Atualizar status.
Coordenar o fluxo de compra.

Entidades iniciais:

orders
Campo Descrição
id Identificador do pedido
customer_id Identificador do cliente
status Status do pedido
total Valor total
created_at Data de criação
updated_at Data de atualização
order_items
Campo Descrição
id Identificador do item
order_id Identificador do pedido
product_id Identificador do produto
quantity Quantidade
unit_price Preço unitário
processed_events
Campo Descrição
event_id Identificador do evento
processed_at Data do processamento
outbox_events
Campo Descrição
id Identificador do evento
aggregate_id Identificador da entidade agregada
event_type Tipo do evento
payload Conteúdo do evento
created_at Data de criação
published_at Data da publicação

Status possíveis:

PENDING
CONFIRMED
CANCELED

Conceitos aplicados:

Arquitetura Hexagonal.
PostgreSQL.
Migrations.
Kafka Producer.
Kafka Consumer.
Transactional Outbox.
Idempotência.
Saga Pattern.
Read Replicas.
4.4. Payment Service

Tecnologias: Nest.js + PostgreSQL.

Responsável por simular o processamento dos pagamentos.

Não será necessária integração com gateways de pagamento reais.

Funcionalidades:

Receber solicitação de pagamento.
Simular aprovação ou rejeição.
Registrar pagamento.
Publicar eventos de resultado.

Entidades iniciais:

payments
Campo Descrição
id Identificador do pagamento
order_id Identificador do pedido
amount Valor do pagamento
status Status do pagamento
created_at Data de criação
updated_at Data de atualização
processed_events
Campo Descrição
event_id Identificador do evento
processed_at Data do processamento

Status possíveis:

PENDING
APPROVED
REJECTED

A simulação de pagamento deverá permitir controlar o resultado para facilitar os testes dos fluxos de sucesso e falha.

Conceitos aplicados:

Arquitetura Hexagonal.
Hono.
Kafka Consumer.
Kafka Producer.
Idempotência.
Retry.
Transações locais. 5. Fluxo principal da aplicação

O fluxo principal será a criação de um pedido e seu processamento.

Fluxo de execução
O cliente solicita a criação de um pedido.
O API Gateway encaminha a requisição ao Order Service.
O Order Service consulta os produtos no Product Service.
O Order Service cria o pedido com status PENDING.
O evento OrderCreated é registrado na Outbox, na mesma transação da criação do pedido.
Um processo de publicação envia o evento ao Kafka.
O Payment Service consome OrderCreated.
O Payment Service simula o processamento do pagamento.
O resultado é persistido no PostgreSQL.
O Payment Service publica PaymentApproved ou PaymentRejected.
O Order Service consome o evento.
O pedido passa para CONFIRMED ou CANCELED.

Diretrizes:

O fluxo deve utilizar comunicação assíncrona entre Order Service e Payment Service.
A comunicação entre Order Service e Product Service poderá começar síncrona, via HTTP. 6. Eventos Kafka

Os eventos devem possuir um contrato padronizado.

Exemplo:

json
{
"eventId": "uuid",
"eventType": "OrderCreated",
"occurredAt": "2026-12-24T12:00:00Z",
"version": 1,
"payload": {
"orderId": "uuid",
"customerId": "uuid",
"total": 199.90
}
}

Eventos iniciais
OrderCreated
PaymentApproved
PaymentRejected
Tópicos iniciais
orders.events
payments.events
Diretrizes
Os eventos devem possuir identificadores únicos e versões de contrato.
Os consumidores deverão ser preparados para receber mensagens duplicadas.
Não compartilhar entidades de domínio entre microsserviços.
Compartilhar somente contratos de integração quando necessário. 7. Saga Pattern

Implementar inicialmente uma Saga baseada em coreografia.

Fluxo
OrderCreated inicia o processamento.
Payment Service processa o pagamento.
PaymentApproved confirma o pedido.
PaymentRejected cancela o pedido.

Posteriormente, implementar uma segunda versão utilizando orquestração.

Objetivos da comparação
Responsabilidades dos serviços.
Acoplamento.
Complexidade.
Tratamento de falhas.
Visibilidade do fluxo de negócio.

Diretrizes:

As compensações deverão ser implementadas de maneira explícita.
Não utilizar transações distribuídas entre bancos de dados. 8. Idempotência

A aplicação deverá suportar processamento de eventos pelo menos uma vez, sem produzir efeitos de negócio duplicados.

Implementar
Identificação única dos eventos.
Tabela processed_events.
Verificação de eventos já processados.
Registro do processamento na mesma transação local da alteração de negócio.
Chave de idempotência na criação de pedidos.

Exemplo:

http
POST /orders
Idempotency-Key: abc-123

O mesmo comando enviado novamente com a mesma chave não deverá criar outro pedido.

Também deverá ser possível simular o recebimento duplicado de eventos Kafka.

9. Transactional Outbox

Implementar o padrão Transactional Outbox no Order Service.

O registro do pedido e do evento correspondente deverá ocorrer na mesma transação PostgreSQL.

Um processo separado será responsável por consultar os eventos pendentes e publicá-los no Kafka.

Após a publicação, o evento deverá ser marcado como publicado.

A implementação deverá considerar
Falhas durante a publicação.
Reprocessamento.
Publicações duplicadas.
Concorrência entre processos publicadores.

Diretrizes:

Não assumir que a publicação no Kafka e a atualização do banco são uma única operação atômica.
A idempotência dos consumidores deverá complementar a Outbox. 10. Read Replicas

Adicionar posteriormente uma réplica de leitura do PostgreSQL utilizado pelo Order Service.

Objetivos
Entender replicação PostgreSQL.
Separar operações de escrita e leitura.
Criar conexões independentes.
Observar replication lag.
Entender consistência eventual.

Criar uma abstração que permita direcionar consultas para a réplica e operações de escrita para o banco principal.

As consultas que exigem leitura imediatamente consistente após uma escrita deverão utilizar o banco principal.

A configuração deverá funcionar localmente via Docker Compose.

Documentar eventuais limitações da simulação local.

11. Redis e Cache

Implementar cache no Product Service.

Utilizar o padrão Cache-Aside.

Fluxo
Consultar Redis.
Se houver cache, retornar o valor.
Caso contrário, consultar MongoDB.
Armazenar o resultado no Redis.
Definir TTL.

Implementar invalidação do cache após atualizações e desativações de produtos.

Conceitos a estudar
Cache hit.
Cache miss.
TTL.
Cache invalidation.
Dados desatualizados.

Diretriz: não adicionar Redis em todos os serviços sem necessidade.

12. Arquitetura Hexagonal

Todos os microsserviços deverão manter separação entre domínio, aplicação e infraestrutura.

Estrutura de referência
text
src/
├── domain/
│ ├── entities/
│ ├── value-objects/
│ ├── services/
│ └── events/
│
├── application/
│ ├── use-cases/
│ └── ports/
│
├── infrastructure/
│ ├── database/
│ ├── kafka/
│ ├── cache/
│ └── repositories/
│
└── interfaces/
├── http/
└── messaging/

Regras
O domínio não pode depender de frameworks.
O domínio não pode depender de bancos de dados.
Os casos de uso devem depender de abstrações.
Implementações concretas devem ficar na infraestrutura.
Controllers e consumers devem funcionar como adaptadores de entrada.
Repositories e publishers devem funcionar como adaptadores de saída.

Diretriz: não criar abstrações desnecessárias. A arquitetura deve permanecer proporcional à simplicidade do projeto.

13. Estrutura do repositório

Utilizar monorepo com pnpm Workspaces.

Estrutura sugerida
text
mini-ecommerce/
│
├── apps/
│ ├── api-gateway/
│ ├── product-service/
│ ├── order-service/
│ └── payment-service/
│
├── packages/
│ ├── contracts/
│ └── event-schemas/
│
├── infrastructure/
│ ├── docker/
│ ├── kafka/
│ ├── postgres/
│ ├── mongodb/
│ └── redis/
│
├── docs/
│ ├── architecture.md
│ ├── events.md
│ └── decisions/
│
├── docker-compose.yml
├── pnpm-workspace.yaml
├── package.json
└── README.md

Diretrizes
Os serviços deverão possuir seus próprios arquivos de configuração, dependências e responsabilidades.
Evitar criar um pacote compartilhado contendo regras de negócio de diferentes microsserviços. 14. Docker e ambiente local

Toda a aplicação deverá ser executável localmente por meio de Docker Compose.

Containers esperados
API Gateway.
Product Service.
Order Service.
Payment Service.
PostgreSQL Primary.
PostgreSQL Read Replica.
MongoDB.
Redis.
Kafka.
Kafka UI.

Inicialmente, utilizar Kafka single-node com KRaft.

Criar
Dockerfiles para os serviços.
docker-compose.yml.
Health checks.
Volumes persistentes.
Variáveis de ambiente.
Configurações de conexão.
Scripts de inicialização e migrations.

O ambiente deverá permitir subir toda a infraestrutura com um comando documentado.

Diretriz: não utilizar serviços AWS ou qualquer dependência obrigatória de cloud.

15. Etapas de implementação

O desenvolvimento deverá seguir obrigatoriamente esta ordem.

Etapa 1 — Estrutura inicial
Criar monorepo.
Configurar pnpm.
Configurar TypeScript.
Criar os serviços.
Criar Dockerfiles.
Configurar Docker Compose.
Subir PostgreSQL e MongoDB.

Critério de conclusão: todos os serviços iniciam corretamente.

Etapa 2 — Funcionalidades básicas
Implementar CRUD de produtos.
Implementar criação de pedidos.
Implementar consulta de pedidos.
Implementar pagamento simulado.
Implementar comunicação HTTP.

Critério de conclusão: realizar uma compra completa de maneira síncrona.

Etapa 3 — Arquitetura Hexagonal
Refatorar os serviços.
Criar entidades de domínio.
Criar casos de uso.
Criar ports e adapters.
Criar testes unitários.

Critério de conclusão: regras de negócio independentes da infraestrutura.

Etapa 4 — Kafka
Configurar Kafka.
Criar tópicos.
Implementar producers.
Implementar consumers.
Criar contratos de eventos.
Substituir comunicação síncrona entre pedidos e pagamentos.

Critério de conclusão: processamento assíncrono de pagamentos.

Etapa 5 — Saga
Implementar coreografia.
Implementar aprovação.
Implementar rejeição.
Implementar compensação.
Documentar o fluxo.
Posteriormente implementar orquestração.

Critério de conclusão: pedido confirmado ou cancelado de acordo com o resultado do pagamento.

Etapa 6 — Confiabilidade
Implementar idempotência.
Implementar Transactional Outbox.
Implementar retry.
Implementar DLQ.
Testar mensagens duplicadas.
Testar indisponibilidade de serviços.

Critério de conclusão: o fluxo deve tolerar falhas sem produzir efeitos duplicados indevidos.

Etapa 7 — Performance
Integrar Redis.
Implementar Cache-Aside.
Implementar invalidação.
Configurar Read Replica.
Separar conexões de leitura e escrita.
Simular replication lag.

Critério de conclusão: demonstrar o funcionamento do cache e da replicação.

Etapa 8 — Kubernetes
Criar manifests.
Criar Deployments.
Criar Services.
Configurar ConfigMaps e Secrets.
Configurar Persistent Volumes.
Configurar Readiness e Liveness Probes.
Estudar HPA.
Escalar consumidores Kafka.

Critério de conclusão: executar os microsserviços no Kubernetes local.

16. Regras de desenvolvimento para o agente de IA

Estas regras devem ser respeitadas durante toda a implementação.

Diretrizes gerais
Implementar somente a etapa solicitada.
Não antecipar etapas futuras sem autorização.
Antes de implementar, explicar brevemente o que será feito e quais conceitos estão envolvidos.
Priorizar implementações simples e didáticas.
Não adicionar bibliotecas desnecessárias.
Não criar abstrações sem justificativa.
Manter os serviços independentes.
Não compartilhar bancos de dados entre microsserviços.
Não compartilhar entidades de domínio entre microsserviços.
Manter TypeScript com tipagem adequada.
Utilizar variáveis de ambiente para configurações.
Não armazenar secrets no repositório.
Criar testes para regras importantes.
Atualizar a documentação quando uma decisão arquitetural for tomada.
Não considerar uma funcionalidade concluída sem executar seus testes.
Explicar decisões arquiteturais relevantes, incluindo alternativas e trade-offs.
Não simular funcionalidades como se fossem implementações reais.
Não adicionar Kubernetes antes da etapa definida.
Não adicionar complexidade de produção que não seja necessária ao objetivo didático.
Abordagem de ensino

O agente deverá atuar também como mentor técnico.

Sempre que implementar um conceito:

Explicar qual problema ele resolve.
Explicar por que foi escolhido.
Mostrar onde está implementado.
Explicar como funciona o fluxo.
Apontar limitações.
Sugerir um experimento simples para observar seu comportamento.

Diretriz: evitar entregar apenas código sem contextualização.

17. Documentação e decisões arquiteturais

Manter documentação atualizada.

Criar Architecture Decision Records (ADR) para decisões relevantes.

Exemplos
ADR-001: Escolha de monorepo.
ADR-002: Escolha do PostgreSQL e MongoDB.
ADR-003: Kafka como mecanismo de mensageria.
ADR-004: Arquitetura Hexagonal.
ADR-005: Saga por Coreografia.
ADR-006: Transactional Outbox.
Estrutura de cada ADR

Cada ADR deverá conter:

Contexto.
Problema.
Alternativas consideradas.
Decisão.
Consequências positivas e negativas.

18. Critérios gerais de qualidade

O projeto deverá:

Ser executável localmente.
Ter instruções claras de inicialização.
Ter contratos de eventos documentados.
Ter migrations versionadas.
Ter testes automatizados.
Ter logs úteis.
Ter tratamento de erros.
Ter separação clara de responsabilidades.
Permitir simular falhas.
Permitir observar o processamento Kafka.
Permitir observar o comportamento do cache.
Permitir observar a replicação do banco.
Funcionalidades fora do escopo

Não é necessário implementar:

Autenticação.
Frontend.
Carrinho de compras.
Estoque.
Frete.
Cupons.
Integração real de pagamentos.

19. Primeiro comando para iniciar o desenvolvimento

Comece pela Etapa 1.

Antes de escrever código
Analise as decisões arquiteturais deste documento.
Apresente a estrutura inicial proposta.
Explique as dependências necessárias.
Explique como os serviços se comunicarão inicialmente.
Identifique eventuais decisões técnicas que precisam ser tomadas.

Depois, implemente a estrutura inicial do monorepo e a infraestrutura básica com Docker Compose.

Não avance para as funcionalidades de negócio antes de concluir e validar a estrutura inicial.

Objetivo final

Construir um pequeno sistema distribuído que permita estudar, implementar, testar e observar na prática os principais padrões e problemas de arquitetura de microsserviços.
