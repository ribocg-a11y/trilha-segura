# Requisitos do protótipo Trilha Segura — Contratadas Nexa

Versão consolidada em 28/12/2026 a partir de `Requisitos do protótipo Trilha Segura — Contratadas Nexa04.pdf` e do blueprint 05.

O protótipo demonstra uma ferramenta diária para colaboradores das contratadas da Nexa na Unidade Vazante. A primeira experiência entrega valor antes de qualquer cadastro ou gestão de tarefa.

## Tela inicial

1. Busca em linguagem natural como ação principal.
2. Atalhos para Prazos, Documentos, Sistemas, Ajuda, Emergência Vazante e Dicionário de siglas.
3. Biblioteca, checklists, avisos e rotinas em segundo nível.
4. Minhas rotinas como recurso voluntário.
5. Contexto de empresa, unidade e papel sem poluir a tela.
6. No máximo três próximos eventos relevantes.

## Regras

- Não exigir cadastro de tarefa, checklist ou rotina na entrada.
- Não premiar login, clique ou velocidade.
- Criticidade por texto, ícone e hierarquia, nunca só por cor.
- Funcionar em celular, tablet e computador.
- Fonte visível junto da orientação.
- IA não inventa regra, prazo, responsável ou consequência.
- A busca opera como IA: constituição, acervo, crítica, resposta curta e aprendizado com Sim / Ainda não.
- O uso pode melhorar memória, fonte e lacuna. O uso não publica regra nova.
- Baixa confiança ou conflito: declarar a lacuna e encaminhar.
- Conteúdo recebido mostra se é fonte recebida, piloto ou pendente.

## Calendário Vazante

Página de primeiro nível. Visualizações: mês, semana, lista e meus alertas. Seeds iniciais com `dateStatus: "to_validate"`. Extração de procedimentos gera sugestão editorial, nunca publicação automática.

## Prazos e rotinas

Rota `/prazos`. Três perspectivas: `colaborador`, `lider`, `tecnico`. A troca muda linguagem e prioridade, não a fonte nem a permissão.

- Colaborador: Entender um documento. O botão Usar câmera fica nesse card. A APR é o exemplo; a câmera aceita qualquer documento.
- TST/engenharia: Guia de acompanhamento técnico — “Que trabalho você está fiscalizando?”. O primeiro conteúdo apresentado é Controles indispensáveis — CRM, vinculado à fonte CRM oficial da unidade. Em seguida vêm a regra de ouro da parada de tarefa e as três camadas de verificação. Só depois entram inspeção, documentos, EPIs, competência, evidências e critério de parada. O sistema não aprova, não libera, não emite laudo e não declara conformidade. Detalhe em `docs/execucao/11-guia-tecnico-tst.md`.

## Emergência

Atalho leve na home. Canais internos só com lista oficial versionada. Protótipo pode mostrar 190, 192 e 193 e placeholders de validação.
