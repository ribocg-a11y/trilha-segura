# Mapa de páginas e comportamentos

Versão consolidada em 28/12/2026 a partir do mapa 04 e do blueprint 05.

Promessa da home: encontrar rapidamente o que preciso para trabalhar corretamente hoje.

## Navegação

Desktop/tablet: Início, Comunicado, Calendário Vazante, Prazos e rotinas, Documentos, Sistemas e acessos, Checklists, Ajuda e contatos, Mais opções.

Celular: Início, Comunicado, Calendário, Prazos, Docs.

Mais: Documentos, Sistemas, Checklists, Ajuda, Emergência, Dicionário, Biblioteca, Histórico, Favoritos, Minhas rotinas, Perfil.

## Rotas

- `/` Início, com a busca do app
- `/comunicados` Comunicado, com os quatro mais recentes, histórico por data e contador de não lidos
- `/calendario` e `/calendario/:eventId` usam o mesmo AppShell das demais páginas do app.
- `/prazos`
- `/documentos` e `/documentos/:documentId`
- `/sistemas`
- `/checklists` e `/checklists/:checklistId`
- `/ajuda`
- `/emergencia`
- `/siglas`
- `/biblioteca`
- `/historico`
- `/minhas-rotinas`
- `/perfil`
- `/editor` somente perfis autorizados
- `/admin` gestão do piloto, uso e aprendizado da IA

## `/prazos`

Três perspectivas. Colaborador vê Entender um documento, com o botão Usar câmera. TST / engenharia vê o Guia de acompanhamento técnico e o campo “Que trabalho você está fiscalizando?”. Ordem da resposta: controles indispensáveis — CRM primeiro; depois regra de ouro e três camadas de verificação; depois inspeção e demais detalhes. Datas permanecem `DATA A VALIDAR` até confirmação oficial.
