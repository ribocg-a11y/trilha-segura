# IA e aprendizado contínuo

A Trilha opera como um sistema de IA de consulta. Ela não treina um modelo de fronteira a cada clique. Ela segue o mesmo ciclo usado em produção por assistentes grandes: constituição fixa, recuperação de fonte, rascunho, crítica, resposta curta, feedback humano e memória.

O que cresce com o uso é a memória do piloto: sinônimo, intenção, fonte preferida, resposta já validada e lacuna editorial. O que não cresce sozinho é regra de segurança.

## O que as IAs grandes fazem

| Prática | Como aparece em GPT, Claude e Grok | Como a Trilha aplica |
| --- | --- | --- |
| Pré-treino e pós-treino | O modelo aprende linguagem em escala e depois é alinhado com exemplos, ranking humano e reforço | O App não retreina um modelo-base. O alinhamento local é a constituição e o feedback Sim / Ainda não |
| Constituição | Claude revisa a resposta contra princípios escritos. O Model Spec da OpenAI define cadeia de comando | `ai-constitution.ts` impede regra nova, telefone inventado, cabeçalho e fonte proibida |
| Recuperação com citação | Grok Collections e RAG corporativo buscam trecho e citam a fonte | O acervo oficial entra primeiro. A internet só entra se o acervo não achar nada |
| Crítica | Constitutional AI pede revisão antes da resposta final | `critiqueAnswer` mede lastro, tamanho, fragmento e telefone |
| Recompensa humana | RLHF e RLAIF usam preferência humana | Sim reforça. Ainda não rebaixa, tenta outra fonte e abre lacuna |
| Avaliação contínua | Conjuntos dourados e revisão semanal de falhas | `eval-500` e `eval-learning` medem resposta e ciclo de memória |
| Ferramenta sem autoridade | Texto da web e de ferramenta não manda na regra | Referência pública não substitui o padrão Nexa |

## Runtime

```mermaid
flowchart TD
  pergunta[Pergunta da pessoa] --> constituicao[Constituição]
  constituicao --> intencao[Intenção]
  intencao --> memoria[Memória validada]
  memoria -->|encontrou| criticaMemoria[Crítica da memória]
  memoria -->|não encontrou| acervo[Busca no acervo]
  acervo --> rerank[Reordenação com reforço de fonte]
  rerank --> rascunho[Resposta curta]
  rascunho --> critica[Crítica]
  criticaMemoria --> resposta[Frase curta + Sim / Ainda não]
  critica --> resposta
  resposta --> episodio[Registro do episódio]
  episodio --> feedback{Sim ou Ainda não}
  feedback -->|Sim| reforco[Memória e fonte sobem]
  feedback -->|Ainda não| lacuna[Lacuna editorial]
  lacuna --> novaFonte[Tenta outra fonte do acervo]
  acervo -->|vazio| internet[Consulta pública invisível]
  internet -->|vazio| esclarecer[Pedir esclarecimento]
```

## O que o uso pode ensinar

- Sinônimo e forma de perguntar
- Intenção: treinamento, sigla, documento, EPI, prazo ou tema
- Fonte que a pessoa marcou como útil
- Resposta já validada para a mesma pergunta ou pergunta muito parecida
- Lacuna quando a resposta não resolveu

## O que o uso não pode ensinar

- Nova regra de segurança
- Data, telefone, responsável ou EPI sem fonte oficial
- Aprovação de atividade a partir de foto
- Número interno de emergência sem lista oficial
- Uso de `MC-SUS-SSO-007-PT` como resposta do App

## Persistência

A memória do aparelho continua em `localStorage` (`trilha-learning`). O serviço de aprendizado compartilhado recebe o retorno Sim / Ainda não, reforça só resposta cujo texto e fonte já estão no acervo, limita a taxa de escrita e o armazenamento, e devolve em `GET /api/learning/shared` o reforço sem o texto da pergunta, nem na forma normalizada. A busca de outra sessão lê esse estado antes de responder. O site do Pages é aberto, então o serviço não pede login do Grok Build.

O GitHub Pages **não** executa esse serviço. O site publicado chama o processo Node em `https://trilha-learning.apps.grok.bot`. Sem esse processo, o aprendizado permanece só no aparelho.

Quando `learning-sheet.json` ou `VITE_LEARNING_SHEET_API` aponta para o aplicativo da Web da planilha, a busca lê `match`, `answer`, `source`, `reward`, `uses` e `time`. O Sim envia só esses campos, sem o texto da pergunta. O aplicativo da Web recusa resposta inventada. O JavaScript publicado não leva token do repositório nem segredo do Google.

O serviço roda como processo Node:

- junto do App: `cd app && pnpm dev` ou `pnpm start`
- sozinho: `cd app && pnpm learning:service` (porta `8787`)
- publicação: pasta `learning-service/`, sem pedir o banco Neon da plataforma. Se `DATABASE_URL` existir, o serviço usa esse Postgres. Sem banco externo, a memória publicada pode zerar quando o processo reinicia.

O build do Pages lê `VITE_LEARNING_API`. Se a variável do repositório estiver vazia, o build usa `https://trilha-learning.apps.grok.bot`. O GitHub Pages não executa o processo Node.

Os arquivos locais ficam em `app/data/learning-events.json` e `app/data/learning-shared.json`. O schema MySQL já declara `learning_episodes`, `learning_memories` e `learning_gaps` para a evolução. Este ciclo não treina modelo de IA e não integra SICLOPE, Rainbow ou Apollus.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `app/client/src/lib/ai-constitution.ts` | Princípios e crítica |
| `app/client/src/lib/ai-runtime.ts` | Ciclo pergunta → resposta → memória |
| `app/client/src/lib/learning-store.ts` | Episódios, memórias, reforços e lacunas |
| `app/server/learning-store.ts` | Eventos e memória compartilhada no servidor |
| `app/server/learning-service.ts` | Processo Node só do aprendizado |
| `app/client/src/lib/trilha-search.ts` | Acervo primeiro, internet depois |
| `app/client/src/pages/Home.tsx` e `Search.tsx` | Feedback que realmente ensina |
| `app/client/src/pages/Admin.tsx` | Painel do aprendizado |
| `app/scripts/eval-learning.ts` | Teste do ciclo Sim / Ainda não |
| `app/scripts/eval-shared-learning.ts` | Teste do Sim de uma sessão para outra |

## Avaliação

```powershell
cd app
pnpm exec tsx scripts/eval-learning.ts
```

O teste confirma três coisas: a primeira busca gera episódio, o Sim faz a próxima busca reutilizar a memória, e o Ainda não abre lacuna.

## Avaliação com 1000 perguntas

```powershell
cd app
pnpm exec tsx scripts/eval-1000.ts
```

A bateria mede resposta, lastro, perguntas douradas, recusa de termo desconhecido, tempo de entrega, reuso da memória e regressão depois do aprendizado. O uso continua sem publicar regra nova.
