# Etapa 3 — Arquitetura Hexagonal

## Objetivo

Separar as regras de negócio da infraestrutura e preparar os serviços para evolução e testes isolados.

A migração será feita em um serviço por vez. O API Gateway não precisa passar por uma migração hexagonal completa: ele deve permanecer como um adapter HTTP fino, sem regras de negócio. Caso seja necessário reorganizá-lo, isso será tratado separadamente e de forma opcional.

## Estratégia incremental

Cada serviço deve concluir todas as partes abaixo antes de iniciar a migração do próximo. A ordem sugerida é Product Service, Payment Service e Order Service, porque o Order Service possui a maior quantidade de coordenação e dependências externas.

Para cada serviço, preservar os endpoints e o comportamento público validados na Etapa 2.

### Parte 1 — Entidades e regras de domínio

- Identificar as entidades, value objects, enums e invariantes do serviço.
- Mover regras de negócio para classes que não dependam de NestJS, banco, HTTP ou broker.
- Definir o que pertence ao domínio e o que é apenas persistência ou transporte HTTP.
- Manter as entidades sem conhecimento de MongoDB, PostgreSQL ou decorators de infraestrutura.

Resultado esperado: as regras centrais podem ser instanciadas e testadas com TypeScript puro.

### Parte 2 — Casos de uso

- Criar casos de uso para as operações relevantes do serviço.
- Fazer os casos de uso coordenarem as regras de domínio, sem conhecer detalhes de controllers ou bancos.
- Definir entradas e saídas próprias dos casos de uso.

Resultado esperado: o fluxo de aplicação fica explícito e deixa de ficar concentrado em controllers ou services genéricos.

### Parte 3 — Ports

- Definir ports de saída para persistência, comunicação HTTP e outros recursos externos.
- Definir ports de entrada quando isso ajudar a expressar os casos de uso.
- Manter as interfaces próximas do domínio ou da aplicação, apontando para abstrações.
- Evitar criar uma interface para cada classe sem uma necessidade arquitetural clara.

Resultado esperado: casos de uso dependem de contratos, não de implementações concretas.

### Parte 4 — Adapters e composição

- Transformar controllers HTTP em adapters de entrada.
- Transformar repositories, clientes HTTP e integrações de banco em adapters de saída.
- Fazer o módulo NestJS conectar os ports às implementações concretas.
- Manter DTOs e formatos de persistência fora do núcleo de domínio.

Resultado esperado: trocar um banco, cliente HTTP ou framework não exige alterar as regras de negócio.

### Parte 5 — Testes e validação

- Essa parte não vai ser realizada agora. Apenas quando for explicitamente mencionada pelo usuário. Entretanto, quando for, o seguinte deve ser implementado:
  - Criar testes unitários das entidades, regras e casos de uso usando doubles ou fakes.
  - Manter testes de integração para adapters e persistência quando necessário.
  - Confirmar que os endpoints continuam compatíveis com a Etapa 2.
  - Registrar decisões estruturais relevantes em ADRs.

Resultado esperado: as regras de negócio são testadas sem NestJS, banco, rede ou broker, e o comportamento HTTP continua preservado.

## Conceitos que serão estudados

- **Domínio:** regras e conceitos próprios do negócio.
- **Caso de uso:** uma operação completa da aplicação, coordenando domínio e ports.
- **Port:** contrato que define uma dependência ou entrada sem escolher sua implementação.
- **Adapter:** implementação que conecta o sistema ao mundo externo, como HTTP, banco ou mensageria.
- **Inversão de dependência:** o núcleo define as abstrações; infraestrutura depende delas.
- **Composition root:** ponto em que as implementações concretas são conectadas aos casos de uso.

## Prós e contras

### Benefícios

- Regras de negócio mais fáceis de testar e entender.
- Menor acoplamento a NestJS, bancos e mecanismos de comunicação.
- Troca de infraestrutura com menor impacto no domínio.
- Dependências externas e limites do serviço ficam mais explícitos.

### Custos e riscos

- Mais arquivos, interfaces e mapeamentos.
- Possível duplicação entre DTOs, entidades e modelos de persistência.
- Risco de criar abstrações artificiais para um domínio pequeno.
- Exige disciplina para impedir que adapters vazem detalhes para o núcleo.

## Quando essa arquitetura é interessante

Ela é especialmente útil quando as regras de negócio são relevantes, quando há múltiplas integrações ou quando o sistema precisa evoluir sua infraestrutura sem reescrever o domínio. Para um CRUD muito simples, o custo pode não compensar; por isso a migração será incremental e proporcional à complexidade de cada serviço.

## Cuidados

Não antecipar Kafka, Saga, retry, outbox ou outras etapas futuras. Cada parte deve ser implementada e validada em um serviço antes de avançar para a próxima parte ou para o próximo serviço.

## Critério de conclusão

Product, Payment e Order Services terão seus respectivos núcleos de domínio e casos de uso isolados da infraestrutura, com ports e adapters definidos de forma proporcional, testes unitários das regras principais e comportamento público preservado.
