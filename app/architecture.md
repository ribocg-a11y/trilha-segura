# Arquitetura e direção visual da Trilha Segura — Contratadas Nexa

## Posicionamento

A Trilha Segura — Contratadas Nexa é a porta de entrada dos colaboradores das empresas contratadas para encontrar orientação confiável e agir corretamente no universo Nexa. Ela não começa como gerenciador de tarefas; começa como uma ferramenta de consulta rápida, contexto e conexão.

**Personalidade:** confiável, humana e resolutiva.

## Direção visual

A interface segue uma estética de **wayfinding industrial contemporâneo**: a pessoa reconhece a Nexa, identifica o caminho e chega à resposta sem esforço. O visual deve ter mais identidade institucional Nexa do que aparência genérica de dashboard.

A marca é construída em camadas:

- assinatura Nexa visível no wordmark, cabeçalho e contexto da unidade;
- laranja como cor de ação, energia e caminho;
- grafite como campo de confiança, busca e suporte;
- creme/cinza quente como base humana e de leitura;
- amarelo como atenção e vermelho reservado a criticidade real;
- trilha, marcos, linhas de conexão e pequenos recortes diagonais como elementos proprietários.

O resultado deve ser jovem e vibrante, mas compatível com ambiente industrial, sem infantilização.

## Princípios da home

1. **Resolver antes de administrar:** busca e atalhos vêm antes de tarefas.
2. **Reconhecimento antes de decoração:** Nexa, unidade e contexto devem ser claros.
3. **Texto + ícone:** ícones ajudam a escanear, mas não substituem linguagem.
4. **Uma decisão por cartão:** cada bloco tem objetivo e ação principal.
5. **Confiança visível:** fonte, revisão, vigência e responsável aparecem junto da resposta.
6. **Progressão voluntária:** rotinas pessoais, alertas e checklists são oferecidos depois que a pessoa encontra valor.

## Layout paradigm

Desktop usa uma coluna lateral curta e uma área principal com busca dominante e atalhos em sequência de necessidade. Mobile usa barra inferior fixa com Início, Calendário, Prazos e Mais. A busca fica na home. O conteúdo não depende de uma grade rígida: cards podem se reorganizar por prioridade e tamanho de tela.

## Tipografia

- Outfit para títulos, números e chamadas de ação.
- Inter para corpo, metadados e documentos.
- Frases de ação começam com verbos.
- Evitar caixa alta em textos longos; usar caixa alta somente em pequenos rótulos de contexto.

## Interação e animação

- Feedback em até 150–200 ms para estados de toque.
- Transições discretas de entrada e foco; nenhuma animação automática na home.
- Busca deve abrir resultados sem deslocamento brusco.
- Offline, sincronização e baixa confiança precisam ter estados textuais claros.

## Arquitetura técnica do protótipo

- React 19 + TypeScript + Vite.
- Tailwind CSS e lucide-react.
- Estado local com localStorage no protótipo.
- Dados de exemplo estruturados como cartões de resposta, atalhos e conteúdo.
- Estado de conectividade simulado para validar offline-first.
- Backend Express/tRPC/Drizzle provisionado para a próxima etapa.
- Rota principal `/` e manifesto em `public/manus-routes.json`.

## Evolução para produção

- PDFs e anexos em object storage privado, com metadados em MySQL.
- Indexação por página, OCR quando necessário, chunks com documento, revisão, vigência, página, item e checksum.
- Busca lexical + vetorial + reranking por contexto, vigência e escopo.
- Cliente PWA com service worker, Cache Storage e IndexedDB; opção nativa posterior com Expo/React Native e SQLite.
- Sincronização por eventos idempotentes, versão de conteúdo e política explícita de conflito.
- Governança rascunho → revisão técnica → publicação → expiração/arquivamento.

## Implementação v0.6 — fontes e fluxos prioritários

A home agora usa cartões estruturados com fonte, página, revisão, vigência, responsável, status editorial e caminho para o PDF recebido. O status diferencia `fonte recebida`, `piloto` e `pendente`; essa distinção aparece na resposta e nos painéis para evitar que conteúdo demonstrativo seja lido como norma vigente.

Os três fluxos priorizados nesta etapa são mantidos como painéis de progressive disclosure: Prazos e rotinas, Documentos e formulários e Dicionário de siglas. A emergência permanece integrada aos atalhos, com cópia dos números públicos e bloqueio explícito para contatos internos ainda não validados. O contexto `Contratada piloto` é propositalmente não produtivo até existir identidade autorizada.


## Implementação v0.7 — Calendário Vazante

O Calendário Vazante passa a ser um eixo temporal do produto, não um mural de comunicados. Ele relaciona eventos da unidade, prazos, documentos, campanhas, reuniões, treinamentos, SIPAT/SIPATs, simulados, auditorias e revisões documentais a fontes versionadas.

A informação segue o grafo `documento → página/item → sugestão editorial → evento ou prazo → alerta voluntário → orientação/checklist/documento relacionado`. A publicação exige fonte, responsável, escopo, data ou estado explícito de `data a validar`, revisão e vigência.

O calendário deve ter rota estável, filtros, mês/semana/lista, detalhe de evento, histórico de mudanças e alertas locais sincronizáveis. A home mostra apenas próximos eventos relevantes. A aprendizagem contextual aparece depois da consulta, sem bloquear a ação nem criar notificações artificiais.


## Implementação v0.8 — primeira rota do Calendário Vazante

A primeira fatia é uma página React em `/calendario`, com seeds locais explicitamente marcados como `to_validate`. A interface não monta uma grade com datas inventadas: as visões mês e semana explicam que dependem da agenda oficial, enquanto a lista permite revisar candidatos com fonte e contexto.

No protótipo, alertas voluntários e a fila de sincronização usam localStorage para tornar o fluxo observável. A evolução de produção deve mover o cache de conteúdo para Cache Storage, dados de usuário para IndexedDB e operações para uma fila persistente com `mutationId` idempotente, confirmação do servidor e reconciliação por `contentVersion`.

A governança é uma máquina editorial: extração → fila → revisão técnica → validação local → aprovação → publicação → atualização/cancelamento → arquivamento. O cliente nunca publica, corrige ou completa dados extraídos por inferência. Eventos alterados preservam `calendar_changes`; cancelados não geram novos alertas; timestamps são UTC e a exibição usa o fuso oficial da unidade.
