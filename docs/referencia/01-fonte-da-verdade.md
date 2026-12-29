# Fonte da verdade

Quando houver conflito entre documentos, vale esta ordem:

1. Procedimentos oficiais Nexa/Vazante em `docs/fontes-ssma/procedimentos-oficiais/`
2. Especificação de produto de 27/12/2026 em `docs/especificacao-atual/`
3. Guias derivados da trilha (bolso, visual, guia rápido)
4. Validações e conceito
5. Histórico

## Especificação vigente de produto

| Arquivo | Papel |
| --- | --- |
| `Trilha Segura — blueprint funcional e técnico para o Cursor05.pdf` | Blueprint mais recente, inclui calendário, prazos, documento por foto e guia técnico |
| `Requisitos do protótipo Trilha Segura — Contratadas Nexa04.pdf` | Requisitos até a fatia v1.3 (CRM) |
| `Arquitetura e direção visual da Trilha Segura — Contratadas Nexa04.pdf` | Arquitetura e direção visual até v1.3 |
| `Trilha Segura — Contratadas Nexa — mapa de páginas e comportamentos04.pdf` | Mapa de páginas até v1.3 |
| `calendario-offline-governanca.pdf` | Offline, fila idempotente e governança do calendário |
| `Instruções para Cursor construir o App Trilha Nexa.pdf` | Stack, modelo SQL, assistente, testes |
| `visual-identity.pdf` | Identidade visual provisória |

## Decisões que substituem documentos antigos

- A home começa por busca e atalhos. **Meu Dia** não é a tela inicial.
- Calendário Vazante é página de primeiro nível.
- No celular, a barra inferior é: Início, Buscar, Calendário, Prazos, Mais.
- Ranking, streak de login e pontos por clique ficam fora do produto.
- A troca de perfil em `/prazos` é lente de experiência, não autorização.
- A IA não publica regra, não inventa data e não aprova APR.

## Fontes normativas principais

- `PG-SUS-SUS-006-PT` — ciclo de vida da contratada (seleção, mobilização, execução, desmobilização)
- `MC-SUS-SSO-002-PT` v3.2 — manual de SSMA para contratadas
- `PGU-VZ-HSM-SST-024-PT` — gerenciamento de contratadas em Vazante
- `PGU-VZ-HSM-SST-033-PT` — avaliação de desempenho local
- `MU-VZ-HSM-SST-001-PT` rev. 6.0 — PAE Vazante
- Anexos 2 a 7 — qualificação, desempenho, infrações, documentos, verificação de campo, riscos críticos
- Formulário APR `DD-VZ-HSM-SST-133-PT` — caso inicial do fluxo Entender um documento
- `PD-SUS-SSO-027-PT` — Agenda Líder de SSMA
- `PG-SUS-SUS-009-PT` — incidentes e acidentes
- `PG-SUS-SSO-017-PT` — indicadores

## Conteúdo relacionado, fora do núcleo do App

- `Jornada do Minério` — programa de reconhecimento com IPP. Não entra na home e não autoriza ranking no App.
- `PG-EXP-EXP-036-PT` — requisitos de SSMA para exploração mineral; usar só se o piloto incluir esse escopo.
- `PG-GDTO-GGO-005-PT` — gestão de mudanças de TI; não é regra de SSMA de contratada.
