# Planilha do reforço da busca

A planilha guarda só `match`, `answer`, `source`, `reward`, `uses` e `time`. Não guarda o texto da pergunta nem a forma normalizada.

O JavaScript publicado chama o aplicativo da Web. Esse endereço não é senha. Não coloque token do repositório nem segredo do Google no site.

A busca publicada lê `app/client/public/learning-sheet.json`. O campo `webAppUrl` aponta para o aplicativo da Web.

## Contrato

- `GET ?action=shared` lê a planilha.
- `POST` com `{ "value": "sim", "match", "answer", "source" }` grava o Sim.
- Resposta ou fonte fora do acervo publicado é recusada.

A gestão do ADM usa outra planilha e outro script, em `google-apps-script/admin/`.
