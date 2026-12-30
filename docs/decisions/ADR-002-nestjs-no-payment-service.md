# ADR-002: NestJS também no Payment Service

## Contexto

O guia inicial sugeria NestJS para API Gateway, Product Service e Order Service, e Hono para Payment Service. Nesta etapa, todos os serviços possuem apenas um endpoint de healthcheck.

## Problema

Usar dois frameworks HTTP diferentes desde o início adiciona uma diferença de infraestrutura antes de existirem regras de negócio que justifiquem a comparação.

## Decisão

Usar NestJS também no Payment Service. O NestJS utiliza o adaptador Express por padrão através de `@nestjs/platform-express`.

Hono não será instalado neste serviço. A comparação entre NestJS e Hono poderá ser feita posteriormente como experimento separado, sem misturar dois roteadores HTTP na mesma aplicação.

## Alternativas consideradas

- Manter Hono: preserva literalmente o guia, mas introduz uma segunda abordagem HTTP sem necessidade na Etapa 1.
- Usar NestJS com Fastify: seria outra escolha de adaptador, mas adicionaria uma dependência e uma comparação adicional agora.
- Usar NestJS com Express: oferece uniformidade entre os serviços e reduz o número de conceitos simultâneos.

## Consequências

Positivas: estrutura consistente, menos dependências e comparação mais simples entre os microsserviços.

Negativas: o projeto não demonstra Hono neste momento e deixa de seguir literalmente a tecnologia sugerida para Payments.
