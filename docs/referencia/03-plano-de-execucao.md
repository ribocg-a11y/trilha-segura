# Plano de execução

## Base de partida

O código em `app/` corresponde ao pacote `trilhanexa02.zip` (26/12/2026):

- Home com busca, atalhos, painéis de prazo, documentos e siglas
- Emergência com números públicos e canais internos pendentes
- Rota `/calendario` com seeds `to_validate`
- PDFs locais do Guia de Bolso e do PG-SUS-SUS-006-PT

Ainda não estão no código extraído:

- Página `/prazos` vista nas capturas de 27/12
- Perfis colaborador / liderança / TST
- Entender um documento
- Guia técnico CRM
- Offline real (service worker, IndexedDB, fila idempotente)
- Busca semântica no acervo completo

## Fatias, na ordem

### Fatia A — `/prazos` (próxima)

Reconstruir a página conforme capturas e especificação v1.0–v1.3:

- Pergunta: “O que eu preciso fazer agora?”
- Seletor: Colaborador, Liderança de primeira linha, TST / engenharia
- Abas: Agora, Ciclos e entregas, Minhas ações
- Seeds com `dateStatus: "to_validate"`
- Ações locais: marcar preparação, salvar alerta, abrir fonte
- Persistência em `localStorage` no protótipo
- Sem painel gerencial, ranking ou evidência oficial

### Fatia B — colaborador: Entender um documento

- Câmera ou arquivo opcional
- Caso demonstrativo: APR
- Tópicos fechados
- Nunca aprovar, liberar ou declarar conformidade

### Fatia C — TST: guia técnico CRM

- Campo “Que trabalho você está fiscalizando?”
- Primeiro bloco: controles indispensáveis
- Regra de ouro de parada
- Verificação em 3 camadas
- Guias demonstrativos: trabalho em altura e espaço confinado
- Fonte CRM oficial ainda precisa ser confirmada pela unidade

### Fatia D — páginas ainda em fachada

Documentos, Sistemas, Checklists, Ajuda, Emergência, Siglas, Biblioteca, Histórico, Perfil.

### Fatia E — produção

MySQL/Drizzle, storage privado, ingestão de PDF, busca híbrida, governança editorial, PWA offline real.

## Critérios para não avançar

- Data inventada
- Telefone interno publicado sem validação
- Conteúdo piloto apresentado como regra vigente
- Foto tratada como evidência oficial
- Perfil visual tratado como permissão

## Ambiente

Neste computador, Node.js, pnpm e Git não estavam instalados no momento da organização. Instale-os antes de `pnpm install` em `app/`.

Testar em 390×844, 768×1024 e 1440×900.
