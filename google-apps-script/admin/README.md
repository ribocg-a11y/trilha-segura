# Gestão compartilhada da Trilha Segura

A planilha `Trilha Segura - Gestao ADM` guarda acessos, bloqueios, ADMs, buscas, pedidos de ajuda, check-ins do mapa e localizações dos aparelhos.

O site publicado lê só `app/client/public/admin-sheet.json`. O campo `webAppUrl` aponta para o aplicativo da Web. Esse endereço não é senha. A senha do ADM fica só nas propriedades do Apps Script, em hash.

Planilha: https://docs.google.com/spreadsheets/d/1_iqh2Epjy4RN5Twy6WVKyBZfJDV3EYPRYFRO-V4K3Kk/edit

## Publicar

1. Abra a planilha e vá em Extensões > Apps Script.
2. Cole `Code.gs` e o manifesto `appsscript.json`.
3. Em Propriedades do script, grave:
   - `SPREADSHEET_ID` = `1_iqh2Epjy4RN5Twy6WVKyBZfJDV3EYPRYFRO-V4K3Kk`
   - `ADMIN_LOGIN` = `jrnunes`
   - `ADMIN_PASSWORD` = a senha inicial, só nesta etapa
4. Execute `setup`. A senha em texto é apagada das propriedades depois do hash.
5. Publique como aplicativo da Web: executar como você, acesso para qualquer pessoa.
6. Autorize planilha e envio de e-mail na conta que publica o script.
7. Cole a URL `/exec` em `app/client/public/admin-sheet.json`.

## Contrato

- `GET ?action=blocked&name=&registration=` informa se o acesso está bloqueado.
- `GET ?action=dashboard&token=` devolve o painel do ADM.
- `GET ?action=frontSummary` devolve o mapa sem nome e sem matrícula.
- `GET ?action=frontMap&token=` devolve o mapa completo para o ADM, com a letra do turno.
- O check-in grava a letra do turno (`A`, `B`, `C`, `D` ou `E`) na aba `checkins`.
- `GET ?action=locationMap&token=` devolve a última localização de cada pessoa para o ADM.
- `POST` com `action` `access`, `search`, `help`, `login`, `logout`, `block`, `unblock`, `createAdmin`, `replyHelp`, `checkin` ou `location`.
