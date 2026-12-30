# ADR-001: Monorepo com pnpm Workspaces

## Contexto

O projeto possui quatro microsserviços que serão evoluídos lado a lado durante o estudo.

## Problema

Precisamos manter os serviços independentes sem tornar a execução local e a instalação de dependências excessivamente complexas.

## Alternativas consideradas

- Repositórios separados: isolamento maior, mas dificulta os experimentos locais e a evolução coordenada.
- Monorepo com npm/yarn workspaces: atende ao agrupamento, mas o guia define pnpm.
- Monorepo com pnpm Workspaces: oferece uma raiz única para comandos e mantém `package.json` por serviço.

## Decisão

Usar monorepo com pnpm Workspaces, sem pacote compartilhado de regras de negócio.

## Consequências

Positivas: inicialização simples, comandos recursivos e dependências isoladas por aplicação.

Negativas: o repositório exige disciplina para não transformar um pacote compartilhado em acoplamento entre domínios.
