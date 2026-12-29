# App Trilha Segura

Este diretório parte do protótipo `trilhanexa02.zip` (26/12/2026) e já contém o esqueleto da evolução.

Os arquivos `requirements.md`, `architecture.md` e `page-map.md` deste pacote estão atrasados. A autoridade vigente está em:

- `../docs/especificacao/blueprint.md`
- `../docs/especificacao/requirements.md`
- `../docs/especificacao/architecture.md`
- `../docs/especificacao/page-map.md`
- `../docs/execucao/`

## O que já existe

- Início, busca local, painéis e emergência do protótipo
- `/calendario`
- Rotas do mapa apontando para páginas de estrutura
- Tipos em `shared/domain/`
- Schema Drizzle do acervo, cartões, checklists, fotos e governança
- Módulos de ingestão, busca, storage e editorial, ainda sem implementação

## Próxima implementação

Fase 1 do plano em `../docs/execucao/04-plano-de-fases.md`, depois da confirmação e da instalação de Node.js e pnpm.

```bash
pnpm install
pnpm dev
```
