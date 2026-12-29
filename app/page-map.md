# Trilha Segura — Contratadas Nexa — mapa de páginas e comportamentos

**Versão:** 0.7 — definição da tela inicial e do Calendário Vazante
**Público prioritário:** colaborador recorrente de empresa contratada na Unidade Vazante.
**Princípio:** a primeira visita não deve exigir cadastro de tarefa, preenchimento de rotina ou entendimento prévio do sistema. A pessoa entra porque precisa resolver algo.

## 1. Promessa da tela inicial

> **Encontrar rapidamente o que preciso para trabalhar corretamente hoje.**

A home deve responder, em poucos segundos, a cinco necessidades comuns:

1. Onde encontro a regra ou orientação que preciso?
2. Qual prazo está próximo?
3. Qual documento, formulário ou sistema devo usar?
4. Com quem devo falar quando a resposta não for suficiente?
5. Existe alguma mudança importante para minha contratada ou unidade?

A gestão de tarefas pessoais, alertas voluntários e acompanhamento de atividades existe, mas não deve dominar a entrada do produto.

## 2. Navegação principal

### Mobile — barra inferior

1. **Início** — busca, atalhos úteis e avisos relevantes.
2. **Buscar** — perguntas em linguagem natural, temas, documentos, sistemas e prazos.
3. **Prazos** — calendário de vencimentos e rotinas publicadas para o perfil.
4. **Mais** — documentos, sistemas, checklists, ajuda, histórico e perfil.

### Desktop/tablet — menu lateral

- Início
- Buscar
- Prazos e rotinas
- Documentos
- Sistemas e acessos
- Checklists
- Ajuda e contatos
- Mais: histórico, favoritos, perfil e configurações

A seção **Minhas tarefas** não aparece como obrigação na primeira versão. Ela é uma ferramenta voluntária acessada por “Mais” ou por um atalho de gestão pessoal.

## 3. Tela inicial — conteúdo obrigatório

### 3.1 Cabeçalho

- Marca Trilha Segura — Contratadas Nexa com assinatura visual reconhecível da Nexa.
- Unidade e contratada em contexto, sem ocupar o espaço principal.
- Indicador discreto de conexão/sincronização.
- Avatar ou menu de perfil.

### 3.2 Saudação orientada por necessidade

Título sugerido: **“O que você precisa resolver?”**

Subtexto: **“Busque uma regra, prazo, documento, sistema ou orientação.”**

A saudação pode ser humana e positiva, mas não deve dar a entender que a pessoa possui tarefas atribuídas.

### 3.3 Busca principal

Placeholder: **“Ex.: qual o prazo do relatório? onde envio o documento? como acesso o sistema?”**

A busca aceita pergunta natural e oferece sugestões reais. Cada resultado deve mostrar tema, tipo, vigência e fonte. Quando não houver confiança suficiente, deve encaminhar a dúvida em vez de inventar.

### 3.4 Atalhos de valor imediato

Os quatro primeiros atalhos da home devem ser:

- **Prazos importantes** — vencimentos, entregas e ciclos relevantes ao perfil.
- **Documentos e formulários** — documentos oficiais, modelos, evidências e instruções.
- **Sistemas e acessos** — onde entrar, para que serve, como solicitar acesso e canal de suporte.
- **Ajuda e contatos** — responsável, canal e escalonamento por assunto.
- **Emergência Vazante** — canais oficiais e formas de acionamento.
- **Dicionário de siglas** — significado, área e contexto das siglas usadas na rotina.

Abaixo deles, em segundo nível:

- **Biblioteca de temas** — segurança, pessoas, meio ambiente, qualidade, suprimentos, mobilização, administrativo e operação.
- **Checklists** — listas de verificação para atividades publicadas.
- **Avisos da unidade** — mudanças vigentes e comunicados importantes.
- **Minhas rotinas** — recurso voluntário para quem quer criar alertas e acompanhamento pessoal.

### 3.5 Atalho de emergência e página de acionamento

A home deve exibir um atalho leve chamado **Emergência Vazante**, integrado ao conjunto de botões e sem depender da busca. Ao clicar, abre a área de detalhe com todos os canais e formas de acionamento. Ele deve reunir os canais oficiais da Unidade Vazante, brigada/ambulância interna, segurança patrimonial quando aplicável, responsável de plantão da contratada e números públicos de emergência. Os contatos internos só podem ser publicados depois de validação formal da Nexa; o protótipo usa estados explícitos de “pendente de cadastro” para não inventar números.

O card deve oferecer ligação ou cópia do contato no celular, indicar quando o canal é interno ou público e lembrar que situações críticas devem seguir o procedimento oficial da unidade.

## 3.5 Avisos úteis

Exibir no máximo três avisos com prioridade clara:

- mudança recente;
- prazo próximo;
- orientação crítica.

Não usar carrossel automático, contagem regressiva artificial ou notificações vazias.

### 3.6 Prova de confiança

Toda orientação deve exibir, de forma legível:

- fonte oficial;
- versão/revisão;
- vigência;
- responsável pelo conteúdo;
- ação recomendada;
- canal para contestar ou pedir ajuda.

## 4. Páginas e comportamento

| Página | Objetivo | Ação principal |
| --- | --- | --- |
| Início | Resolver uma necessidade rapidamente | Buscar ou abrir um atalho |
| Buscar | Encontrar resposta por pergunta, tema ou palavra | Abrir cartão de orientação |
| Resposta | Transformar informação em ação segura | Executar, abrir fonte ou encaminhar |
| Prazos e rotinas | Consultar vencimentos e ciclos | Ver detalhe ou adicionar alerta voluntário |
| Documentos | Encontrar PDF, modelo, evidência ou procedimento | Abrir documento na página correta |
| Sistemas e acessos | Entender sistemas usados pelas contratadas | Abrir acesso, instrução ou suporte |
| Checklists | Apoiar execução de uma atividade | Iniciar checklist publicado |
| Ajuda e contatos | Resolver situações sem resposta automática | Encaminhar ao responsável correto |
| Biblioteca | Navegar por temas e trilhas de conhecimento | Abrir tema ou coleção |
| Minhas rotinas | Gestão pessoal opcional | Criar alerta, acompanhamento ou dica |
| Histórico e favoritos | Retomar respostas e documentos usados | Reabrir conteúdo |
| Perfil | Definir contexto, empresa e permissões | Atualizar contexto autorizado |

## 5. Fluxo padrão

`necessidade → busca/atalho → resposta curta → ação recomendada → evidência ou encaminhamento`

A IA não deve transformar uma pergunta simples em formulário. Ela só solicita contexto quando esse contexto muda a resposta ou a segurança da orientação.

## 6. Papéis de uso

- **Colaborador de campo:** busca, respostas, documentos, sistemas, prazos, checklists e ajuda.
- **Líder operacional:** tudo do colaborador + rotinas da equipe e validações autorizadas.
- **Administrativo/SSMA:** documentos, vencimentos, entregas, fontes e pendências do contrato.
- **Gestor/editor:** governança, publicação, revisão e acompanhamento do conteúdo.

## 7. Regras visuais da home

- Laranja Nexa para ação e orientação.
- Grafite para confiança, busca e suporte.
- Cores institucionais Nexa como camada de reconhecimento, não como decoração excessiva.
- Creme/cinza claro como base de leitura.
- Amarelo apenas para atenção; vermelho somente para risco crítico.
- Ícones acompanhados de texto; nenhum ícone isolado deve carregar uma decisão importante.
- Formas inspiradas em trilha, marcos, caminho e conexão, sem parecer aplicativo infantil.
- Fotos de pessoas reais da operação podem entrar depois, com autorização; na home inicial, priorizar clareza e velocidade.

## 8. Fora da primeira tela

Não colocar como conteúdo dominante:

- cadastro de tarefa diária;
- ranking, pontos ou streak;
- checklist obrigatório para entrar;
- painel gerencial;
- métricas de desempenho individual;
- excesso de documentos ou cards normativos;
- animações que atrasem a busca.

## 9. Critérios de aceite da home

- Um colaborador entende em até 10 segundos para que serve o App.
- Consegue iniciar uma busca sem saber o nome do documento.
- Encontra Prazos, Documentos, Sistemas e Ajuda sem abrir um menu confuso.
- Não é obrigado a cadastrar tarefa ou preencher rotina.
- Uma resposta mostra fonte, vigência, ação e canal de ajuda.
- A mesma home funciona em celular, tablet e computador com hierarquia adaptada.


## 10. Adendo v0.7 — Calendário Vazante

O **Calendário Vazante** passa a ser uma página de primeiro nível no desktop/tablet e uma opção fixa na navegação inferior do celular. Ele reúne eventos da unidade, prazos, campanhas, reuniões, treinamentos, SIPAT/SIPATs, simulados, auditorias, paradas, comunicados com período e datas de revisão documental.

### 10.1 Entrada

- Desktop/tablet: item próprio entre Buscar e Prazos e rotinas.
- Celular: item próprio na barra inferior entre Buscar e Prazos.
- Home: mostrar no máximo três próximos eventos relevantes, sem transformar a tela inicial em agenda.

### 10.2 Visualizações

- Mês para visão da movimentação da Unidade Vazante.
- Semana para preparação imediata.
- Lista para busca, filtros e acessibilidade.
- Meus alertas para eventos salvos voluntariamente.

### 10.3 Filtros

Categoria, período, público, unidade, contratada, obrigatório/recomendado/informativo, fonte vigente e alertas salvos.

### 10.4 Detalhe do evento

Todo evento mostra título, categoria, data, horário ou “data a validar”, local/canal, público, resumo, preparação, responsável, fonte, página/item, revisão, vigência e status. As ações são abrir fonte, abrir conteúdo relacionado, salvar alerta, remover alerta e compartilhar pelo canal autorizado.

### 10.5 Relação com documentos e procedimentos

Prazos e periodicidades encontrados em PDFs entram como sugestões editoriais. O sistema não publica uma data automaticamente. Um editor confirma data, escopo, periodicidade e responsável. A fonte deve permanecer visível no evento.

### 10.6 Critérios de aceite

- Usuário abre o calendário sem procurar em Mais.
- Encontra um evento por categoria ou período.
- Identifica o que acontece, quando, para quem, o que preparar e a fonte.
- Consegue salvar e remover um alerta voluntário.
- Distingue data confirmada, data a validar, evento alterado e evento cancelado.
- Abre documento, prazo, checklist ou orientação relacionada.
- Eventos essenciais têm estratégia offline definida.
