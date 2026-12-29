# Plano de fases

A execução segue fatias. Cada fase só avança se a regra de ouro continuar intacta: sem data inventada, sem telefone interno não validado, sem piloto apresentado como regra vigente, sem foto tratada como evidência oficial.

## Fase 0 — Base GitHub

Pasta, Git, Node, pnpm e GitHub CLI. Ferramentas locais já instaladas. Falta o repositório privado.

## Fase 1 — Espinha dorsal, banco e cadastro

- Rotas completas, inclusive `/prazos` e `/admin`
- Schema MySQL e primeira migration
- Cadastro de empresas, contratos, pessoas e papéis
- Home com busca
- Resumo já preparado para abrir pelos controles indispensáveis

## Fase 2 — `/prazos`

Três lentes, datas `to_validate`, persistência local.

Na lente Colaborador, o card Entender um documento fica acima das abas Agora, Ciclos e entregas e Minhas ações. O botão Usar câmera mora nesse card.

## Fase 3 — Câmera nesse card, para qualquer documento

- Foto ou arquivo a partir de Usar câmera
- APR só como exemplo escrito no card
- Cruzamento com o acervo
- Orientação: o que é, para que serve, como usar
- Foto não aprova atividade

## Fase 4 — CRM em primeiro plano

- Controles indispensáveis no resumo da busca e da leitura do documento
- Regra de ouro de parada
- Verificação em 3 camadas
- Guia técnico do TST: “Que trabalho você está fiscalizando?”
- Primeiro bloco: Controles indispensáveis — CRM
- Em seguida: regra de ouro da parada e verificação em três camadas
- Depois: inspeção, documentos, EPIs, competência, evidências e critério de parada
- Conteúdo vinculado à fonte CRM oficial da unidade
- Controles específicos só com fonte, versão, escopo e pertinência
- Demonstração inicial: trabalho em altura e espaço confinado

## Fase 5 — Páginas de apoio

Documentos, Sistemas, Checklists, Ajuda, Emergência, Siglas, Biblioteca, Histórico, Perfil.

## Fase 6 — Acervo pesquisável

Ingestão, índice lexical, citação obrigatória. O índice do piloto já responde a partir do acervo oficial.

## Fase 7 — ADM, busca híbrida e editorial

- Área `/admin`
- Acessos, uso, principais perguntas
- Runtime de IA com constituição, crítica, memória e feedback
- Embeddings e fila editorial
- Publicação só com humano

## Fase 8 — Offline real

Service worker, IndexedDB, fila idempotente.

## Fase 9 — Piloto Vazante

Conteúdo validado, canais oficiais, calendário confirmado.

## Melhoria contínua

Não é uma fase final. Depois de cada entrega, o backlog em `09-melhoria-continua.md` é revisado.

## Teste visual obrigatório

390×844, 768×1024 e 1440×900.
