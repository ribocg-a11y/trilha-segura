# Linguagem e stack

## Decisão

A linguagem do App é **TypeScript**, de ponta a ponta.

| Camada | Escolha | Motivo |
| --- | --- | --- |
| Interface | React 19 + TypeScript + Vite | Já especificada e já usada no protótipo |
| Visual | Tailwind CSS + lucide-react | Tokens provisórios: laranja `#F15A24`, grafite `#3C3C3B`, base `#F5F5F2` |
| API | Express + tRPC | Um contrato tipado entre tela e servidor |
| Banco | MySQL + Drizzle | Base canônica da especificação |
| Arquivos | Object storage privado (S3 compatível) | PDFs e fotos não ficam públicos |
| Offline | PWA, Cache Storage, IndexedDB, fila idempotente | Uso em campo |
| Busca | Lexical no acervo, com citação e memória do uso | Pergunta de trabalho precisa achar sigla e sentido |
| IA | Constituição, crítica, feedback e aprendizado local | O App opera como IA de consulta e fica mais preciso com o uso |

Python não entra como linguagem do App. Se no futuro o OCR ou o embedding pedirem um worker separado, isso fica atrás da API, sem mudar a língua do produto.

## Por que não mudar agora

- A especificação vigente já fecha essa stack.
- O protótipo já está em React/TypeScript.
- Tipos compartilhados evitam divergência entre cartão, busca e tela.
- MySQL guarda metadados, cartões, prazos e governança com transação e vigência.

## O que o protótipo usa hoje

- `localStorage` para identidade do aparelho, uso, localização e aprendizado do piloto.
- Busca no índice do acervo, com memória de respostas já validadas.
- PDFs oficiais servidos a partir do acervo e de `app/client/public/sources/`.

Na evolução, `localStorage` deixa de guardar conteúdo. Cartões e fila vão para IndexedDB. Originais vão para storage privado.

## Identidade

O pacote atual ainda carrega autenticação de origem Manus. Na execução GitHub, a identidade de produção será definida com a Nexa (pendência já registrada). Até lá, o protótipo pode seguir com sessão de demonstração, sem tratar perfil visual como permissão.
