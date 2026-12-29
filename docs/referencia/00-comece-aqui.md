# Comece aqui

## O que é o projeto

A **Trilha Segura — Contratadas Nexa** é a porta de entrada dos colaboradores das empresas contratadas na Unidade Vazante. Ela reduz a distância entre uma dúvida e a execução correta.

Jornada principal:

`necessidade → busca ou calendário → resposta curta → ação → evidência → fonte → acompanhamento`

O App não é um manual digitalizado e não é um chatbot livre. A primeira visita não exige cadastro de tarefa, checklist ou aprendizagem prévia.

## Ordem de leitura para executar

1. `docs/especificacao-atual/blueprint.md`
2. `docs/especificacao-atual/requirements.md`
3. `docs/especificacao-atual/architecture.md`
4. `docs/especificacao-atual/page-map.md`
5. `docs/03-plano-de-execucao.md`
6. Fontes oficiais em `docs/fontes-ssma/`

Os PDFs em `docs/especificacao-atual/` são a versão mais recente. Os markdowns da mesma pasta consolidam essa especificação para implementação.

## Estado atual

- Há um protótipo React em `app/`, extraído do pacote de 26/12/2026.
- Esse código já tem Início, busca, painéis de prazo/documento/sigla, emergência e a rota `/calendario`.
- As capturas de 27/12 mostram a página `/prazos` com três perfis, mas o código dessa página **não está** no zip. A próxima fatia precisa reconstruí-la a partir da especificação vigente.
- Node.js, pnpm e Git não estavam disponíveis neste ambiente no momento da organização.

## Próximo passo de execução

Implementar `/prazos` conforme a especificação v1.3: três perspectivas, Entender um documento no perfil colaborador, guia técnico CRM no perfil TST/engenharia, e manter todas as datas como `to_validate`.
