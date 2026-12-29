# Arquitetura e direção visual

Versão consolidada em 29/12/2026. A direção visual permanece a de 28/12/2026. A arquitetura de resposta passou a operar como IA de consulta com aprendizado contínuo.

## Posicionamento

Porta de entrada das contratadas. Consulta rápida, contexto e conexão. Personalidade: confiável, humana e resolutiva.

## Visual

Wayfinding industrial contemporâneo.

- Laranja: ação e caminho (`#F15A24`, provisório)
- Grafite: confiança (`#3C3C3B`, provisório)
- Base clara: `#F5F5F2`
- Outfit para títulos; Inter para corpo
- Ícone sempre com texto nas ações principais

## Stack do protótipo

- React 19 + TypeScript + Vite
- Tailwind CSS e lucide-react
- Express + tRPC + Drizzle + MySQL na evolução
- Runtime de IA no cliente: constituição, busca no acervo, crítica, memória e feedback
- `localStorage` para identidade do aparelho, uso, localização e aprendizado do piloto
- Produção: PWA, Cache Storage, IndexedDB, fila idempotente

## Arquitetura da IA

```mermaid
flowchart LR
  ui[Início e Buscar] --> runtime[Runtime da IA]
  runtime --> constituicao[Constituição]
  runtime --> memoria[Memória do uso]
  runtime --> acervo[Índice do acervo]
  runtime --> web[Consulta pública]
  runtime --> critica[Crítica]
  critica --> cartao[Resposta curta]
  cartao --> feedback[Sim / Ainda não]
  feedback --> memoria
  feedback --> adm[Painel ADM]
  memoria --> runtime
```

A cadeia de comando é fixa: constituição e fonte oficial acima da memória; memória acima do rascunho novo; referência pública só quando o acervo não encontra nada.

Detalhe do ciclo em `docs/execucao/12-ia-e-aprendizado.md`.

## Fluxo da pessoa

```mermaid
flowchart TD
  necessidade[Necessidade] --> busca[Busca ou calendário]
  busca --> resposta[Resposta curta]
  resposta --> acao[Ação]
  acao --> evidencia[Evidência]
  evidencia --> fonte[Fonte]
  fonte --> acompanhamento[Acompanhamento]
  resposta --> retorno[Sim / Ainda não]
  retorno --> aprendizado[Memória e lacuna]
  aprendizado --> busca
```

## Evolução

1. Home, busca, fontes e fluxos prioritários
2. Calendário Vazante
3. Prazos por responsabilidade
4. Leitor documental
5. Guia técnico CRM: o motor de orientação entrega primeiro controles indispensáveis, regra de ouro da parada de tarefa e verificação em três camadas. Inspeção, documentos e EPIs vêm depois.
6. Governança, ingestão e offline real
7. Aprendizado contínuo do uso, sem publicação automática de regra
