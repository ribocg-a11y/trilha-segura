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

A memória do aparelho continua em `localStorage` (`trilha-learning`). O reforço compartilhado fica no arquivo `app/client/public/learning-shared.json`. Esse arquivo guarda só `match`, resposta, fonte, intenção, recompensa e contagem. Não guarda o texto da pergunta nem a forma normalizada.

A busca publicada lê esse arquivo no próprio Pages. O reforço só entra quando a resposta e a fonte já estão no acervo. Resposta inventada é recusada.

O Sim atualiza o arquivo pelo workflow `Gravar reforço compartilhado`, ou pelo script `app/scripts/apply-shared-reinforcement.mjs`. Esse caminho usa o repositório e o GitHub Actions. Não usa o disco do host Grok Build nem o Postgres desse host.

A outra pessoa só vê o reforço depois que o arquivo foi gravado **e** o Pages publicou de novo. Até essa publicação, a busca publicada continua com o arquivo anterior.

O serviço Node local continua disponível para o App em desenvolvimento:

- junto do App: `cd app && pnpm dev` ou `pnpm start`
- sozinho: `cd app && pnpm learning:service` (porta `8787`)

O build do Pages lê `learning-shared.json` do próprio site. Se `VITE_LEARNING_API` estiver preenchida, a busca volta a chamar esse serviço. O GitHub Pages não executa processo Node.

Os arquivos locais do processo Node ficam em `app/data/learning-events.json` e `app/data/learning-shared.json`. O schema MySQL já declara `learning_episodes`, `learning_memories` e `learning_gaps` para a evolução. Este ciclo não treina modelo de IA e não integra SICLOPE, Rainbow ou Apollus.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `app/client/src/lib/ai-constitution.ts` | Princípios e crítica |
| `app/client/src/lib/ai-runtime.ts` | Ciclo pergunta → resposta → memória |
| `app/client/src/lib/learning-store.ts` | Episódios, memórias, reforços e lacunas |
| `app/client/public/learning-shared.json` | Reforço compartilhado publicado com o Pages |
| `app/scripts/apply-shared-reinforcement.mjs` | Grava o Sim no arquivo, só com resposta do acervo |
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
