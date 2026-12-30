# Requisitos do protótipo Trilha Segura — Contratadas Nexa

O protótipo deve demonstrar uma ferramenta diária para colaboradores das contratadas da Nexa na Unidade Vazante. A primeira experiência deve entregar valor antes de pedir qualquer cadastro ou gestão de tarefa.

## Prioridade da tela inicial

1. Busca em linguagem natural como ação principal.
2. Atalhos visíveis para Prazos, Documentos, Sistemas, Ajuda, Emergência Vazante e Dicionário de siglas.
3. Biblioteca, checklists, avisos e rotinas como acessos secundários.
4. Minhas tarefas/rotinas como recurso voluntário, nunca como obrigação ou conteúdo dominante.
5. Contexto de empresa, unidade e papel sem poluir a tela.

## Fluxo obrigatório demonstrado

A pessoa deve conseguir abrir a home, pesquisar uma pergunta real, ler uma resposta orientada por ação, identificar responsável, prazo e fonte, abrir um checklist ou documento quando fizer sentido, concluir uma ação opcional, registrar a conclusão no dispositivo, simular perda e retorno de conexão e enviar feedback.

## Conteúdo do MVP demonstrado

O protótipo usa conteúdo de exemplo inspirado no material recebido, sem substituir a validação técnica da Nexa. Toda resposta mostra fonte, revisão e vigência simuladas.

## Navegação

- Início, com a busca do app
- Calendário Vazante
- Prazos e rotinas
- Documentos
- Sistemas e acessos
- Checklists
- Ajuda e contatos
- Mais: biblioteca, histórico, favoritos, perfil e minhas rotinas

## Regras de produto

- Não exigir cadastro de tarefa, checklist ou rotina na entrada.
- Não premiar login vazio, clique ou velocidade.
- Exibir criticidade por texto, ícone e hierarquia, nunca apenas por cor.
- Permitir uso em celular, tablet e computador.
- Persistir localmente ações voluntárias e feedback.
- Informar quando há alterações pendentes de sincronização.
- Manter a fonte visível junto da orientação.
- Não permitir que a IA invente regra, prazo, responsável ou consequência.
- Quando a confiança for baixa ou houver conflito, declarar a lacuna e encaminhar.
- Ícones devem sempre ter rótulo textual em ações principais.
- A página inicial deve ser útil mesmo para quem nunca usou o App.

## Atalho obrigatório de emergência

A home deve apresentar um atalho leve chamado “Emergência Vazante”, integrado ao conjunto de botões e com destaque laranja. Ao clicar, abre a área com todos os canais de acionamento. Números internos não podem ser inventados: devem vir de uma lista oficial versionada da Unidade Vazante e das contratadas. O protótipo pode exibir placeholders de validação e os números públicos 190, 192 e 193, que também devem ser revisados pela governança local antes da publicação.

## Fatia executável v0.6 — validação de valor

A próxima fatia deve demonstrar três fluxos completos na home, sem exigir cadastro na entrada:

1. **Prazo/documento:** abrir um prazo encontrado no material, exibir status da fonte, abrir o PDF recebido e salvar alerta voluntário local.
2. **Sigla desconhecida:** buscar por sigla, termo ou área, exibir significado, contexto, fonte e abrir o PDF recebido.
3. **Emergência/canal oficial:** abrir canais internos e públicos, permitir copiar números públicos e manter canais internos explicitamente pendentes até validação formal.

Todo conteúdo recebido deve mostrar se é fonte recebida, piloto ou pendente. Nenhum exemplo pode aparecer como regra vigente sem revisão, responsável, escopo e vigência definidos. O contexto da contratada no protótipo deve ser identificado como piloto, e não como identidade de produção.

O indicador de offline desta etapa é de teste. A implementação de offline real continua condicionada a service worker, Cache Storage, IndexedDB e fila de sincronização idempotente.


## Calendário Vazante — requisito de produto

O menu deve conter uma página de primeiro nível chamada **Calendário Vazante**. Ela reunirá eventos importantes da Unidade Vazante para as contratadas: SIPAT/SIPATs, reuniões, eventos, campanhas, treinamentos, reciclagens, simulados, auditorias, paradas, comunicados temporários, prazos e datas de revisão documental.

O calendário deve ter visualizações de mês, semana, lista e meus alertas. Deve permitir filtros por categoria, período, público, unidade, contratada, prioridade e fonte. Cada item deve apresentar o que acontece, quando, para quem, onde ou por qual canal, o que preparar, responsável, fonte, revisão, vigência e status.

Datas e recorrências identificadas em procedimentos entram como sugestões editoriais. O sistema não pode inventar data, responsável, local, feriado ou telefone. “Data a validar” deve ser um estado explícito. Alterações e cancelamentos devem gerar histórico e atualizar os alertas salvos.

O calendário deve se conectar a Prazos, Documentos, Sistemas, Checklists, Biblioteca, Busca, Ajuda e aprendizagem contextual. A home pode mostrar no máximo três próximos eventos relevantes. A navegação móvel deve manter Calendário visível na barra inferior.


## Implementação v0.8 — rota Calendário e eventos extraídos

A rota `/calendario` deve iniciar com seis eventos seed, todos com `dateStatus: "to_validate"`, sem transformar periodicidades ou prazos em datas oficiais. A primeira versão deve permitir lista, mês, semana, meus alertas, filtro por categoria, detalhe, fonte, preparação e alerta voluntário.

Alertas salvos devem permanecer no dispositivo durante o modo offline, gerar uma operação local com identificador idempotente e entrar em fila até a conexão voltar. Ao sincronizar, a operação só é removida após confirmação; eventos cancelados, expirados ou alterados devem atualizar o cache e preservar o histórico.

Eventos encontrados em procedimentos devem passar por extração, fila editorial, revisão técnica, validação local e aprovação antes da publicação. O editor deve classificar cada item como evento, prazo, regra ou gatilho de checklist. Campos obrigatórios: fonte, página/item, dono, suplente, escopo, público, vigência, fuso, status e data confirmada ou `to_validate`.
