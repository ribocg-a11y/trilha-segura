# Planilha do reforço da busca

A planilha guarda só `match`, `answer`, `source`, `reward`, `uses` e `time`. Não guarda o texto da pergunta nem a forma normalizada.

O JavaScript publicado chama o aplicativo da Web. Esse endereço não é senha. Não coloque token do repositório nem segredo do Google no site.

## O que a conta Google precisa fazer

Esta pasta não cria a planilha sozinha. É preciso uma conta Google que possa:

1. Criar uma planilha com a aba `reforco` e o cabeçalho `match,answer,source,reward,uses,time`.
2. Abrir Extensões → Apps Script, colar `Code.gs` e `appsscript.json`.
3. Em Propriedades do script, gravar `SPREADSHEET_ID` com o id da planilha.
4. Implantar → Nova implantação → Aplicativo da Web.
   - Executar como: eu
   - Quem tem acesso: qualquer pessoa
5. Copiar o URL público `https://script.google.com/macros/s/…/exec`.
6. Colocar esse URL em `app/client/public/learning-sheet.json` no campo `webAppUrl`.

Não envie senha, token OAuth nem chave de conta de serviço no chat.

## Contrato

- `GET ?action=shared` lê a planilha.
- `POST` com `{ "value": "sim", "match", "answer", "source" }` grava o Sim.
- Resposta ou fonte fora do acervo publicado é recusada.
