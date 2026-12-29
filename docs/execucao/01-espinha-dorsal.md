# Espinha dorsal do App

## Produto

**Trilha Segura — Contratadas Nexa**, piloto Vazante, em português do Brasil.

A Trilha é a porta de entrada. Combina consulta, câmera de documento, calendário, documentos, sistemas, checklists, aprendizagem contextual e encaminhamento humano.

A home começa pela busca. A câmera fica em Prazos, no card Entender um documento da lente Colaborador.

## Jornada

1. A pessoa chega com uma necessidade ou com um documento.
2. Busca em linguagem de trabalho, abre o Calendário Vazante, ou entra em Prazos e fotografa um documento no card Entender um documento.
3. Recebe um resumo curto, sempre aberto pelos **controles indispensáveis** quando a dúvida ou o documento tocar atividade, risco ou execução.
4. O resumo explica ação, o que é o documento, para que serve, como usar, responsável, prazo, evidência e fonte.
5. Age: abre documento, checklist, sistema ou encaminhamento.
6. Vê a fonte, a revisão e o padrão oficial da Nexa.
7. Acompanha prazo, alerta voluntário ou dúvida encaminhada.

## Foco normativo: CRM

O resumo é orientado por Critical Risk Management — Gestão ou Controle de Riscos Críticos.

- Controles críticos são barreiras físicas, sistemas ou procedimentos essenciais. A ausência ou falha aumenta drasticamente o risco de morte.
- Regra de ouro: se qualquer controle crítico da atividade estiver ausente ou ineficaz, a tarefa não começa ou é paralisada até a regularização.
- Verificação em 3 camadas:
  1. Gerentes gerais e gerentes — visão sistêmica e de recursos
  2. Supervisores e coordenadores — condições antes e durante a execução
  3. Operadores, executantes e mantenedores — checagem direta antes de iniciar

Etapas da metodologia no App:

1. Identificar atividade com potencial de fatalidade
2. Mostrar os controles indispensáveis daquela atividade, com fonte
3. Oferecer verificação de campo antes e durante a execução

Os controles específicos de cada atividade saem do acervo oficial. O App não inventa barreira, EPI ou critério de parada.

## Quatro memórias

| Memória | O que guarda | Quem pode alterar |
| --- | --- | --- |
| Normativa | Procedimentos, páginas, cartões publicados, controles críticos, vigência | Editor autorizado, após revisão humana |
| Contexto | Empresa, unidade, contrato, etapa, papel, calendário | Governança local e ADM |
| Operacional do usuário | Alertas, checklists, fotos de consulta, histórico | A própria pessoa, com sincronização |
| Editorial | Perguntas sem resposta, conflitos, sinônimos sugeridos | A IA sugere; o humano publica |

A IA aprende sinônimos, intenções, fontes preferidas, respostas já marcadas como úteis e lacunas. Ela não publica regra, não inventa data e não aprova atividade a partir de foto. O ciclo está em `12-ia-e-aprendizado.md`.

## Superfícies

Navegação no celular: Início, Buscar, Calendário, Prazos, Mais.

Rotas previstas:

- `/` Início, com busca
- `/buscar` Busca
- `/calendario` e `/calendario/:eventId`
- `/prazos` com lentes `colaborador`, `lider` e `tecnico`
- No card Entender um documento, dentro de `/prazos` e da lente Colaborador: botão Usar câmera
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
- `/editor` conteúdo
- `/admin` gestão do App, acessos, empresas e uso

A troca de lente em `/prazos` muda linguagem e prioridade. Não muda fonte nem permissão.

Na lente Colaborador, o card Entender um documento traz o botão Usar câmera. Na lente TST / engenharia, o painel pergunta “Que trabalho você está fiscalizando?”. O primeiro bloco da resposta é Controles indispensáveis — CRM, depois a regra de ouro da parada e as três camadas de verificação. Inspeção, documentos e EPIs vêm depois. Detalhe em `11-guia-tecnico-tst.md`.

## Resposta padrão

Toda orientação publicada segue esta ordem:

1. Controles indispensáveis e regra de parada, quando houver risco crítico
2. Ação imediata
3. Conclusão curta
4. O que é, para que serve e como usar, no caso de documento
5. Passos
6. Responsável
7. Prazo
8. Evidência
9. Fonte (documento, página/item, revisão, validade)
10. Próxima ação
11. Encaminhamento, quando a confiança for baixa ou houver conflito

## Melhoria contínua

O App não se limita ao que já foi lido no acervo. Cada pergunta vira episódio. Sim reforça a memória. Ainda não abre lacuna e tenta outra fonte. Cada ciclo compara uso real, perguntas sem resposta e práticas de mercado, e propõe melhoria. A proposta entra na fila editorial ou no backlog de produto. Publicação de regra continua humana.

## O que fica de fora

- Ranking, streak de login e pontos
- Aprovação automática de atividade crítica a partir de foto
- Números internos de emergência sem lista oficial versionada
- Jornada do Minério como função do App
- Publicação automática a partir de PDF ou foto
