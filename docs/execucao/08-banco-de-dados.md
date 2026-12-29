# Banco de dados

Base canônica: **MySQL**, com Drizzle em `app/drizzle/schema.ts`.

Princípios:

- Nada operacional se apaga em silêncio. Revisão antiga vira `superseded`.
- Toda escrita relevante gera auditoria.
- IDs estáveis e timestamps em UTC.
- Dado da empresa fica isolado por `companyId` e `contractId`.
- Foto de consulta expira; o registro da leitura permanece sem a imagem.

## Cadastro

| Tabela | Para que serve |
| --- | --- |
| `companies` | Empresas contratadas |
| `company_contacts` | Contatos da empresa |
| `units` | Unidades, começando por Vazante |
| `contracts` | Contrato, serviço, risco e etapa |
| `users` | Pessoas que entram no App |
| `memberships` | Vínculo pessoa–empresa–contrato–papel |
| `roles` e `permissions` | Acesso de colaborador, editor e ADM |
| `access_audit` | Histórico de concessão e revogação |

## Acervo e resposta

| Tabela | Para que serve |
| --- | --- |
| `source_documents`, `source_pages`, `source_chunks`, `source_embeddings` | Originais e busca |
| `document_types` | Tipos que a câmera precisa reconhecer |
| `content_cards` | Respostas publicadas |
| `critical_activities` | Atividades com potencial de fatalidade |
| `critical_controls` | Controles indispensáveis e regra de parada |
| `control_verifications` | Checagens de campo nas 3 camadas |
| `checklists`, `checklist_items`, `checklist_runs`, `checklist_answers` | Listas e execuções |
| `calendar_events`, `deadlines`, `glossary_entries`, `emergency_channels` | Rotinas da unidade |

## O que a pessoa faz no App

| Tabela | Para que serve |
| --- | --- |
| `interactions` | Toda pergunta e todo resultado |
| `query_photos` | Foto temporária da câmera |
| `document_readings` | Leitura, tipo identificado, orientação e confiança |
| `unanswered_questions` | Lacunas |
| `escalations` | Encaminhamento humano |
| `reminders` | Alertas voluntários |
| `favorites` e `history_entries` | Retorno rápido |
| `sync_events` | Fila offline idempotente |

## Gestão

| Tabela | Para que serve |
| --- | --- |
| `usage_events` | Utilização do App |
| `learning_episodes` | Cada pergunta e a resposta entregue |
| `learning_memories` | Respostas reforçadas ou rebaixadas pelo uso |
| `learning_gaps` | Ainda não e outras lacunas do aprendizado |
| `editorial_suggestions` e `editorial_changes` | Fila e publicação |
| `improvement_proposals` | Melhoria contínua |
| `retention_jobs` | Expiração de foto e dado pessoal |

## Rotinas que o banco precisa sustentar

1. Cadastrar empresa, contrato e pessoa
2. Perguntar e receber resumo com controles indispensáveis
3. Fotografar qualquer documento e guardar a leitura
4. Executar checklist e verificação de controle crítico
5. Salvar alerta de calendário
6. Encaminhar dúvida
7. ADM consultar uso, perguntas e acessos
8. Editor publicar conteúdo
9. Sincronizar o que foi feito offline

O schema já declara essas tabelas. O banco local `trilha_segura` já está criado, com a migration `app/drizzle/0001_trilha_segura.sql` aplicada. O aprendizado do piloto também declara `app/drizzle/0003_learning.sql`. Enquanto o MySQL de aprendizado não estiver aplicado, o ciclo vive em `localStorage` e, no servidor local, em `app/data/learning-events.json`. Detalhes em `10-banco-local.md`.
