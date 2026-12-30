# Comece aqui

Este é o ponto de partida da execução no GitHub.

## O que já está pronto

- Pasta `trilha-segura/` organizada como repositório.
- App em `app/`, com Início (busca na home), Calendário, Prazos, câmera no card Entender um documento, guia técnico CRM, identificação do piloto e área ADM.
- Acervo oficial em `acervo/originais/`, com catálogo em `acervo/catalogo.json` e índice pesquisável em `app/client/public/acervo-index.json`.
- Runtime de IA: constituição, busca no acervo, crítica, resposta curta, feedback e memória do uso.
- Espinha dorsal, stack, armazenamento e fases definidos nesta pasta.

## O que ainda não começou

Publicação editorial humana em escala, offline real com IndexedDB e conteúdo oficial de emergência da unidade. O aprendizado do piloto já registra episódio, memória e lacuna. Ele não publica regra.

## Ordem de leitura

1. `01-espinha-dorsal.md` — o que o App é e como a pessoa percorre.
2. `02-stack.md` — linguagem e peças técnicas.
3. `03-acervo-e-respostas.md` — como guardar procedimentos, fotos, listas e checklists, e como responder.
4. `12-ia-e-aprendizado.md` — como o App opera e aprende como IA.
5. `04-plano-de-fases.md` — ordem de execução.
6. `06-camera-documento.md` — câmera para qualquer documento.
7. `07-area-adm.md` — gestão do App.
8. `08-banco-de-dados.md` — cadastro e persistência.
9. `09-melhoria-continua.md` — evolução e comparação de mercado.
10. `docs/especificacao/` — autoridade de produto.

## Estado do código

Já existem Início, busca no acervo com consulta pública invisível, esclarecimento só quando nada é encontrado, resposta curta com Sim / Ainda não, aprendizado local do uso, `/prazos` com câmera para qualquer documento, guia técnico CRM, calendário com detalhe, páginas de apoio, área ADM com painel de aprendizado e captura de localização com consentimento.

Ainda não existem: publicação editorial automática, offline real e lista oficial versionada dos canais internos de emergência.

## Ambiente

Node.js, pnpm, Git e GitHub CLI já estão instalados neste computador. O repositório público é `ribocg-a11y/trilha-segura`.
