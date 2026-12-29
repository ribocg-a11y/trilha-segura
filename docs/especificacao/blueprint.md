# Blueprint funcional e técnico

Versão consolidada em 28/12/2026 a partir de `Trilha Segura — blueprint funcional e técnico para o Cursor05.pdf`.

Produto: Trilha Segura — Contratadas Nexa  
Unidade-piloto: Vazante  
Idioma: português do Brasil

## Decisão de produto

A Trilha é a porta de entrada das contratadas. Combina consulta, calendário, documentos, sistemas, checklists, aprendizagem contextual e encaminhamento humano.

## Implementação

1. Ler `requirements.md`, `architecture.md`, `page-map.md` e este blueprint.
2. Preservar a home; não transformá-la em painel gerencial.
3. Tipos: `Source`, `ContentCard`, `CalendarEvent`, `Deadline`, `GlossaryEntry`, `Checklist`, `Reminder`, `Escalation`.
4. Calendário com lista, filtros, detalhe, fonte e alerta voluntário.
5. Seeds `pilot`, `received` ou `to_validate`.
6. Extração editorial sem publicação automática.
7. `/prazos` com três contextos operacionais.
8. Entender um documento sem aprovar APR.
9. Guia técnico centrado em barreira crítica e critério de parada. Na lente TST / engenharia, a pergunta é “Que trabalho você está fiscalizando?”. Prioridade CRM: o briefing produz controles indispensáveis antes dos demais detalhes, depois a regra de ouro da parada e as três camadas de verificação. O conteúdo fica vinculado à fonte CRM oficial da unidade.
10. Testar 390×844, 768×1024 e 1440×900.
11. A busca opera como IA de consulta: constituição, memória do uso, acervo, crítica, resposta curta e feedback. O aprendizado cresce com o uso e não publica regra.

Quando faltar data, responsável ou telefone, registrar pendência editorial.
