# Trilha Segura — Contratadas Nexa

Porta de entrada das empresas contratadas da Unidade Vazante. A pessoa chega com uma dúvida, encontra uma resposta curta com fonte, age e acompanha.

Jornada:

`necessidade → busca ou calendário → resposta curta → ação → evidência → fonte → acompanhamento`

O App não é um manual digitalizado e não é um chatbot livre.

## Pasta deste repositório

Esta pasta (`trilha-segura/`) é a base para o GitHub. O material original permanece na pasta-mãe do projeto, sem exclusão.

| Pasta | Conteúdo |
| --- | --- |
| `app/` | Protótipo React + TypeScript e esqueleto da evolução |
| `acervo/` | Originais oficiais, fotos de exemplo e catálogo |
| `docs/especificacao/` | Blueprint, requisitos, arquitetura e mapa vigentes |
| `docs/execucao/` | Espinha dorsal, stack, armazenamento e fases |
| `docs/capturas/` | Telas de calendário e prazos |
| `docs/diagramas/` | Fluxos e conexões |
| `docs/referencia/` | Organização anterior, validações e contexto |

## Como ler antes de implementar

1. `docs/execucao/00-comece-aqui.md`
2. `docs/execucao/01-espinha-dorsal.md`
3. `docs/execucao/02-stack.md`
4. `docs/execucao/03-acervo-e-respostas.md`
5. `docs/execucao/04-plano-de-fases.md`
6. `docs/execucao/06-camera-documento.md`
7. `docs/execucao/07-area-adm.md`
8. `docs/execucao/08-banco-de-dados.md`
9. `docs/execucao/09-melhoria-continua.md`
10. `docs/especificacao/blueprint.md`

## Como executar o protótipo

Pré-requisitos: Node.js, pnpm e Git.

```bash
cd app
pnpm install
pnpm dev
```

## Regra de ouro

Nunca inventar data, prazo, telefone, responsável, EPI ou regra. Conteúdo de piloto permanece identificado como piloto. Foto de qualquer documento orienta e não aprova atividade. O resumo abre pelos controles indispensáveis quando houver risco crítico. Números internos de emergência só entram depois de validação formal da unidade.

## GitHub

O repositório deve ser **privado**. Os PDFs e fotos do acervo são documentos internos da Nexa/Vazante. A publicação no GitHub acontece depois da confirmação deste plano e da instalação de Git e GitHub CLI neste computador.
