# Etapa 7 — Performance

## Objetivo

Observar e melhorar leituras frequentes sem esconder as implicações de consistência.

## Entregas

- Redis com estratégia Cache-Aside.
- Invalidação após alterações de produtos e pedidos.
- Read Replica para PostgreSQL.
- Separação explícita de conexões de leitura e escrita.
- Experimento que simule replication lag e documente seus efeitos.

## Critério de conclusão

É possível demonstrar hit/miss do cache, invalidação correta e comportamento de leitura durante atraso de replicação.
