# Trilha Segura — blueprint funcional e técnico para o Cursor

**Produto:** Trilha Segura — Contratadas Nexa  
**Unidade-piloto:** Vazante  
**Público:** colaboradores, líderes, SSMA, administrativo e gestores de empresas contratadas  
**Idioma:** português do Brasil  
**Objetivo do documento:** orientar a construção do App sem depender de interpretação informal do conceito

## 1. Decisão de produto

A Trilha é a porta de entrada das contratadas para o universo Nexa. Ela reduz a distância entre uma dúvida e a execução correta.

A jornada principal é:

> **necessidade → busca ou calendário → resposta curta → ação → evidência → fonte → acompanhamento**

O App não é um manual digitalizado. Também não é um chatbot livre. Ele combina consulta, calendário operacional, documentos, sistemas, checklists, aprendizagem contextual e encaminhamento humano.

A primeira visita não deve exigir cadastro de tarefa, preenchimento de checklist ou aprendizagem prévia. A pessoa entra porque precisa resolver algo.

## 2. Navegação e paginação

### 2.1 Navegação principal no desktop e tablet

O menu lateral deve apresentar, nesta ordem:

1. **Início**
2. **Buscar**
3. **Calendário Vazante**
4. **Prazos e rotinas**
5. **Documentos**
6. **Sistemas e acessos**
7. **Checklists**
8. **Ajuda e contatos**
9. **Mais opções**

A ordem coloca o Calendário no primeiro nível porque ele reúne o movimento da unidade e antecipa necessidades que ainda não viraram dúvidas.

### 2.2 Navegação no celular

A barra inferior deve conter:

- **Início**;
- **Buscar**;
- **Calendário**;
- **Prazos**;
- **Mais**.

O menu “Mais” abre Documentos, Sistemas, Checklists, Ajuda, Emergência, Dicionário, Biblioteca, Histórico, Favoritos, Minhas rotinas e Perfil.

### 2.3 Rotas estáveis

```text
/                         Início
/buscar                   Busca e respostas
/calendario               Calendário Vazante
/calendario/:eventId      Detalhe de evento
/prazos                   Prazos e rotinas
/documentos               Documentos e formulários
/documentos/:documentId   Detalhe do documento
/sistemas                 Sistemas e acessos
/checklists               Checklists publicados
/checklists/:checklistId  Execução de checklist
/ajuda                    Ajuda e contatos
/emergencia               Emergência Vazante
/siglas                   Dicionário de siglas
/biblioteca               Biblioteca de temas
/historico                Histórico e favoritos
/minhas-rotinas           Rotinas e alertas voluntários
/perfil                   Perfil e contexto autorizado
/editor                   Governança editorial, somente perfis autorizados
```

A rota deve reabrir o mesmo contexto. Um link para `/calendario/evento-id` deve abrir o evento, sua fonte, seus documentos relacionados e as ações permitidas.

## 3. Conteúdo e função de cada página

| Página | O que mostra | Ação principal | Conexões |
|---|---|---|---|
| Início | busca, atalhos, próximos eventos, avisos e estado de conexão | resolver uma necessidade | Busca, Calendário, Prazos, Documentos |
| Buscar | pergunta, filtros, resultados e baixa confiança | abrir resposta | Cartão, Fonte, Ajuda, Checklist |
| Resposta | ação, passos, responsável, prazo, evidência, fonte e confiança | executar ou encaminhar | Documento, Checklist, Evento, Sistema |
| Calendário Vazante | eventos da unidade em mês, semana e lista | abrir evento ou salvar alerta | Fonte, Prazos, Campanhas, Aprendizagem |
| Detalhe do evento | data, horário, local, público, descrição, responsável, fonte e anexos | participar, lembrar ou abrir orientação | Documento, Contato, Checklist |
| Prazos e rotinas | ciclos diários, semanais, mensais, trimestrais e anuais | abrir detalhe e adicionar alerta | Calendário, Documento, Evidência |
| Documentos | PDFs, modelos, evidências e versões vigentes | abrir documento no item correto | Cartão, Evento, Checklist |
| Sistemas e acessos | finalidade, caminho de entrada, pré-requisito e suporte | acessar ou pedir autorização | Ajuda, Contrato, Perfil |
| Checklists | listas publicadas por atividade e risco | iniciar checklist | Cartão, Documento, Evidência |
| Ajuda e contatos | responsáveis, escalonamento e encaminhamentos | enviar dúvida com contexto | Busca, Evento, Contrato |
| Emergência Vazante | canais internos e públicos validados | ligar ou copiar | PAE, Unidade, Procedimento |
| Dicionário de siglas | termo, significado, área e exemplo | pesquisar sigla | Documento, Cartão, Aprendizagem |
| Biblioteca | temas, coleções e trilhas curtas | explorar um tema | Busca, Cartões, Documentos |
| Histórico e favoritos | respostas, eventos e documentos retomáveis | reabrir conteúdo | Perfil, Privacidade |
| Minhas rotinas | alertas e acompanhamentos criados voluntariamente | criar ou pausar alerta | Prazos, Calendário, Sync |
| Perfil | unidade, contratada, função e permissões autorizadas | corrigir contexto | Busca, Calendário, Escopo |
| Editor | ingestão, revisão, aprovação, publicação e expiração | publicar conteúdo aprovado | Todas as entidades de conteúdo |

## 4. Calendário Vazante

### 4.1 Papel do calendário

O Calendário Vazante não é apenas uma agenda. Ele é a visão temporal do que muda, exige presença, exige preparação ou gera uma obrigação para as contratadas.

Ele deve reunir:

- SIPAT/SIPATs, conforme a nomenclatura adotada pela unidade;
- reuniões de contratadas, SSMA, líderes e integração;
- campanhas de segurança, saúde, meio ambiente e qualidade;
- treinamentos e reciclagens;
- mobilizações, paradas, auditorias e verificações em campo;
- eventos institucionais da Unidade Vazante;
- prazos de relatórios, documentos e evidências;
- datas de revisão ou expiração de documentos;
- simulados e exercícios de emergência;
- comunicados com data de início e fim;
- eventos recorrentes identificados nos procedimentos.

Nenhuma data deve ser inventada pelo sistema. Quando o procedimento indicar a existência de uma recorrência sem indicar o dia, o App deve criar um registro `data_a_validar`, não um evento definitivo.

### 4.2 Modos de visualização

O usuário pode alternar entre:

- **Mês:** visão geral da movimentação da unidade;
- **Semana:** preparação próxima e conflitos de agenda;
- **Lista:** eventos ordenados por data, com filtros e fonte;
- **Meus alertas:** somente eventos e prazos salvos voluntariamente.

No celular, a lista deve ser a visualização inicial. No tablet e desktop, o mês pode ser a visualização inicial, desde que os cards mantenham texto e categoria.

### 4.3 Filtros

Filtros mínimos:

- categoria;
- período;
- unidade;
- contratada ou escopo;
- público-alvo;
- obrigatório, recomendado ou informativo;
- fonte vigente;
- eventos com alerta salvo.

Categorias devem usar texto, ícone e cor. Cor não pode ser o único sinal.

### 4.4 Cartão de evento

Cada evento deve apresentar:

- título;
- categoria;
- data e horário ou indicação de data a confirmar;
- local ou canal;
- público-alvo;
- resumo em uma frase;
- preparação necessária;
- responsável;
- fonte, página/item, revisão e vigência;
- status: rascunho, publicado, atualizado, cancelado, encerrado ou data a validar;
- ações: abrir fonte, adicionar alerta, compartilhar pelo canal autorizado e abrir conteúdo relacionado.

### 4.5 Eventos extraídos de procedimentos

O pipeline deve procurar nos documentos expressões como:

- “até o 5º dia útil”;
- “mensal”, “trimestral”, “semestral” e “anual”;
- “em 24 horas”;
- “antes do início da atividade”;
- “reciclagem”, “treinamento”, “simulado”, “campanha”, “reunião” e “auditoria”;
- nomes de eventos, campanhas e semanas temáticas;
- datas de revisão, vencimento e validade.

O resultado da extração é uma **sugestão editorial**. O sistema não publica automaticamente. Um editor confirma a data, o escopo, a periodicidade e a fonte.

No material já identificado, são candidatos à revisão editorial:

| Candidato | Tipo | Referência conhecida | Estado inicial |
|---|---|---|---|
| Relatório mensal de SSMA e evidências | prazo recorrente | Guia de Bolso SSMA, p. 4 | fonte recebida; validar calendário |
| Avaliação trimestral | ciclo de desempenho | Guia de Bolso SSMA, p. 4 | fonte recebida; confirmar data e público |
| Registro de incidentes em 24h | obrigação com prazo | Guia de Bolso SSMA, p. 1 | não criar evento sem definir evento ou SLA |
| Agenda do Líder | rotina/evento | Guia de Bolso SSMA, p. 1 | identificar conteúdo e periodicidade |
| PAE, simulado e evacuação | emergência | Guia de Bolso SSMA, p. 1 | validar calendário oficial da unidade |
| SIPAT/SIPATs e campanhas | evento/campanha | inserir a partir do calendário oficial | não inventar datas |
| Reuniões da unidade e contratadas | reunião | inserir a partir de agenda autorizada | não inventar datas |

“Incidentes em 24h” pode ser um SLA e não necessariamente um evento de calendário. O editor deve escolher entre `deadline`, `event`, `rule` ou `checklist_trigger`.

## 5. Modelo de dados do calendário

```sql
calendar_events(
  id,
  title,
  category,
  description,
  status,
  audience_json,
  unit_id,
  company_scope_json,
  location,
  channel,
  starts_at,
  ends_at,
  all_day,
  date_status,
  recurrence_rule,
  preparation_json,
  owner_role,
  source_document_id,
  source_page,
  source_item,
  content_version,
  valid_from,
  valid_until,
  published_at,
  created_at,
  updated_at
)

calendar_event_relations(
  id,
  event_id,
  entity_type,
  entity_id,
  relation_type
)

calendar_reminders(
  id,
  event_id,
  user_id,
  remind_at,
  channel,
  status,
  created_at,
  dismissed_at
)

calendar_changes(
  id,
  event_id,
  change_type,
  previous_value_json,
  new_value_json,
  reason,
  author_id,
  created_at
)
```

`date_status` deve aceitar `confirmed`, `to_validate`, `cancelled` e `closed`. Um evento com `to_validate` nunca deve aparecer como data confirmada.

## 6. Fluxos principais

### 6.1 Dúvida para ação

```text
pergunta cotidiana
  → busca lexical + semântica
  → filtro por unidade, contratada, função e vigência
  → cartão de resposta
  → ação recomendada
  → documento, checklist, calendário ou ajuda
  → evidência e feedback
```

### 6.2 Evento para preparação

```text
home ou calendário
  → cartão do evento
  → data, público, local e status
  → “o que preparar”
  → documento, checklist ou orientação relacionada
  → adicionar alerta voluntário
  → lembrar sem punir
```

### 6.3 Prazo recorrente para calendário

```text
fonte recebida
  → extração de periodicidade
  → sugestão editorial
  → validação de data, escopo e responsável
  → publicação como prazo ou evento
  → ocorrência futura
  → alerta voluntário
  → revisão quando a fonte mudar
```

### 6.4 Evento alterado ou cancelado

```text
mudança oficial
  → nova versão do evento
  → registro de auditoria
  → aviso para quem salvou alerta
  → atualização no calendário
  → histórico preservado
```

### 6.5 Aprender no momento certo

```text
usuário abre orientação ou evento
  → sistema identifica conceito crítico
  → microexplicação de até dois minutos
  → pergunta curta de recuperação
  → resposta ligada à fonte
  → revisão espaçada em outro momento
```

### 6.6 Dúvida sem resposta

```text
busca sem confiança
  → declarar que não encontrou resposta segura
  → capturar pergunta e contexto mínimo
  → encaminhar para responsável
  → gerar item na fila editorial
  → notificar retorno autorizado
  → atualizar cartão ou sigla após revisão
```

## 7. Conexões entre as entidades

```mermaid
flowchart LR
  DOC[Documento fonte] --> PAGE[Página / item / chunk]
  PAGE --> CARD[Cartão de orientação]
  PAGE --> GLOSS[Sigla / definição]
  PAGE --> DEAD[Prazo / regra temporal]
  PAGE --> EVENT[Evento do Calendário]
  CARD --> CHECK[Checklist]
  CARD --> SYS[Sistema / canal]
  CARD --> HELP[Responsável / ajuda]
  EVENT --> CHECK
  EVENT --> CARD
  EVENT --> DOC
  DEAD --> EVENT
  DEAD --> ALERT[Alerta voluntário]
  GLOSS --> CARD
  CARD --> SEARCH[Índice de busca]
  EVENT --> SEARCH
  DOC --> SEARCH
  SEARCH --> ANSWER[Resposta com fonte]
  ANSWER --> FEEDBACK[Feedback / lacuna]
  FEEDBACK --> EDITOR[Fila editorial]
  EDITOR --> DOC
```

A fonte é o ponto de autoridade. Cartões, siglas, prazos, eventos e checklists podem reutilizar uma fonte, mas não devem apagar sua referência. Quando a fonte expira, as entidades dependentes entram em revisão.

## 8. Aprendizado da aplicação

A Trilha possui quatro memórias distintas.

### 8.1 Memória normativa

Guarda documentos, páginas, itens, versões, vigência, escopo, responsáveis e relações. É a única base autorizada para respostas normativas.

### 8.2 Memória de contexto

Guarda unidade, contratada, contrato, função, etapa do contrato e contexto da pergunta. O contexto altera o ranking, não inventa uma regra.

### 8.3 Memória operacional do usuário

Guarda apenas o necessário para retomar uso: documentos recentes, eventos salvos, alertas, checklists iniciados, perguntas encaminhadas e preferências. Deve haver controle de privacidade e opção de apagar histórico pessoal quando permitido.

### 8.4 Memória editorial

Guarda perguntas sem resposta, avaliações negativas, conflitos de fonte, eventos sem data, siglas ambíguas e sugestões de novos conteúdos. Ela serve para melhorar cobertura; não altera regras sozinha.

A IA aprende sinônimos, intenções, relações e lacunas. A IA não publica regra, muda prazo ou altera canal sem aprovação humana.

## 9. Retenção saudável de informação

A retenção deve ser consequência de uso útil, não de pressão artificial.

Aplicar:

- microaprendizagem ligada ao trabalho real;
- prática de recuperação em perguntas curtas;
- espaçamento entre revisões;
- exemplos contextualizados para a Unidade Vazante;
- retomada de eventos e regras já consultados;
- resumo antes da fonte completa;
- lembretes voluntários e pausáveis.

Evitar:

- streak de login;
- ranking entre contratadas;
- pontos por clique;
- notificações sem mudança real;
- testes longos que atrasam uma emergência;
- conteúdo infantilizado;
- perda de progresso por ausência legítima.

### 9.1 Ciclo sugerido

1. **Primeiro contato:** orientação curta e ação.
2. **Após a ação:** “quer entender por que isso importa?”
3. **Revisão breve:** uma pergunta de recuperação.
4. **Revisão espaçada:** retorno voluntário relacionado a uma rotina ou evento.
5. **Evidência:** checklist, documento aberto ou encaminhamento concluído.

### 9.2 Métricas

Medir:

- resolução útil;
- tempo até a primeira ação correta;
- identificação da fonte;
- retorno por nova necessidade real;
- eventos salvos e efetivamente úteis;
- taxa de abertura de conteúdo relacionado;
- respostas corretas em microperguntas opcionais;
- buscas sem resultado;
- dúvidas encaminhadas com resolução;
- alertas descartados por excesso ou irrelevância.

Não declarar sucesso apenas por DAU, login, tempo de tela, número de cliques ou sequência de dias.

## 10. Governança do calendário e conteúdo

Cada evento, prazo e cartão publicado precisa de:

- dono do conteúdo;
- suplente;
- fonte;
- página/item;
- revisão;
- vigência;
- escopo;
- status editorial;
- data da última validação;
- motivo da alteração;
- histórico de versões.

Fluxo editorial:

```text
rascunho → extraído → revisão técnica → aprovado → publicado → atualizado/cancelado → arquivado
```

O sistema deve impedir publicação quando faltar fonte, dono ou status de validade. Uma alteração no documento deve listar eventos, prazos, cartões, siglas e checklists afetados.

## 11. Instruções de implementação para Cursor

1. Ler `requirements.md`, `architecture.md`, `page-map.md` e este blueprint.
2. Preservar o que já existe e não substituir a home por um painel gerencial.
3. Criar tipos compartilhados para `Source`, `ContentCard`, `CalendarEvent`, `Deadline`, `GlossaryEntry`, `Checklist`, `Reminder` e `Escalation`.
4. Criar a rota `/calendario` e a rota de detalhe `/calendario/:eventId`.
5. Criar dados seed marcados como `pilot`, `received` ou `to_validate`.
6. Implementar primeiro lista de eventos, filtros, detalhe, fonte e alerta voluntário.
7. Relacionar eventos com prazos, documentos, cartões, checklists e siglas.
8. Criar as tabelas SQL do calendário e migrações Drizzle.
9. Criar endpoints tRPC para listar, detalhar, filtrar, salvar alerta e registrar mudança.
10. Respeitar escopo de unidade, contratada e perfil.
11. Implementar extração de datas e periodicidades como sugestão editorial, nunca publicação automática.
12. Implementar histórico de mudanças, cancelamento e atualização de eventos salvos.
13. Adicionar suporte offline para eventos essenciais e alertas locais.
14. Implementar aprendizagem contextual sem bloquear a ação principal.
15. Criar testes de fonte, escopo, recorrência, fuso horário, evento cancelado, conflito e sincronização idempotente.
16. Testar em 390×844, 768×1024 e 1440×900.
17. Rodar `pnpm check`, `pnpm build`, testes e verificação HTTP das rotas.

Quando um procedimento mencionar uma data sem contexto suficiente, registrar pendência editorial. Nunca preencher data, responsável ou telefone por inferência.

## 12. Critérios de aceite do Calendário Vazante

O calendário será considerado pronto para piloto quando um usuário conseguir:

1. abrir o Calendário pela navegação principal;
2. alternar entre mês, semana e lista;
3. filtrar uma campanha, reunião, prazo ou evento;
4. abrir o detalhe e identificar data, público, local, fonte e responsável;
5. abrir o documento ou orientação relacionada;
6. salvar e remover um alerta voluntário;
7. ver claramente uma data ainda não validada;
8. perceber quando um evento foi alterado ou cancelado;
9. continuar consultando eventos essenciais em modo offline real;
10. encontrar no máximo três próximos eventos relevantes na home sem transformar a home em agenda cheia.

O Calendário não deve virar mural de comunicados. Cada item precisa responder: **o que acontece, quando, para quem, o que preparar e de onde veio essa informação**.
