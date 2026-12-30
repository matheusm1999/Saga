# Arquitetura inicial

Nesta primeira etapa, o repositório é um monorepo pnpm com quatro aplicações independentes. Cada aplicação possui seu próprio `package.json`, `tsconfig.json`, Dockerfile e ponto de entrada.

O API Gateway será a entrada HTTP pública. Nesta etapa ele ainda não encaminha chamadas: apenas comprova que o serviço sobe. Os quatro serviços usam NestJS para manter uma base HTTP uniforme durante o aprendizado inicial. Essa é uma decisão consciente em relação ao guia original, que indicava Hono para Payments; a comparação com outro framework HTTP pode ser feita posteriormente, em um experimento isolado. PostgreSQL e MongoDB são provisionados pelo Docker Compose, mas a persistência será adicionada na Etapa 2.

Não há comunicação entre serviços nesta etapa. A primeira comunicação será HTTP síncrona entre Order Service e Product Service na Etapa 2. Kafka, Redis, migrations e a Saga ficam deliberadamente para as etapas previstas no guia.
