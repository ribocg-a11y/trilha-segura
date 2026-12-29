# Arquitetura e direção visual

Versão consolidada em 28/12/2026 a partir de `Arquitetura e direção visual da Trilha Segura — Contratadas Nexa04.pdf`.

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
- `localStorage` apenas para preferências e estado de protótipo
- Produção: PWA, Cache Storage, IndexedDB, fila idempotente

## Evolução

1. Home, busca, fontes e fluxos prioritários
2. Calendário Vazante
3. Prazos por responsabilidade
4. Leitor documental
5. Guia técnico CRM: o motor de orientação entrega primeiro controles indispensáveis, regra de ouro da parada de tarefa e verificação em três camadas. Inspeção, documentos e EPIs vêm depois.
6. Governança, ingestão e offline real
