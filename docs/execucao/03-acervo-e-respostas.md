# Acervo, armazenamento e respostas

O App só responde bem se o acervo estiver separado em camadas. Original, texto extraído, cartão publicado e foto de consulta não se misturam.

## Camadas

### 1. Originais imutáveis

PDFs e fotos ficam em object storage privado. No desenvolvimento, a cópia de trabalho está em `acervo/originais/`.

Cada original tem código, revisão, SHA-256, unidade, escopo e status. Os documentos do acervo são oficiais e são o padrão da Nexa.

Um original nunca é editado. Nova revisão entra como novo arquivo. A versão anterior permanece marcada como substituída.

### 2. Páginas e trechos

O pipeline extrai texto por página. OCR só entra quando não houver camada textual. Cada trecho guarda documento, página, item, título e texto.

### 3. Cartões publicados

O cartão é a unidade de resposta. Ele aponta para a fonte. O primeiro bloco do cartão, quando a atividade tiver risco crítico, é a lista de controles indispensáveis.

### 4. Controles críticos

Cada atividade de risco grave tem:

- evento indesejado
- controles indispensáveis
- regra de parada
- camada de verificação (gerente, supervisor, executante)
- fonte, revisão e status

Sem fonte, o App declara a lacuna.

### 5. Listas e checklists

Checklists são estrutura: itens, criticidade, fonte, execução local e sincronização.

### 6. Fotos

| Uso | Guarda | Pode virar regra? |
| --- | --- | --- |
| Foto de formulário no acervo | Original + metadados | Só depois de revisão humana |
| Foto enviada pelo colaborador | Temporária, com consentimento | Nunca. A leitura não aprova, não libera e não declara conformidade |

A câmera aceita **qualquer documento**: APR, PT, ASO, checklist, procedimento impresso, lista de presença, certificado, ordem de serviço e outros que aparecerem no campo. A APR recebida é só o primeiro exemplo.

Fluxo da foto:

1. Colaborador abre Prazos, na lente Colaborador, e toca em Usar câmera no card Entender um documento
2. Fotografa o documento
3. O App lê o texto e identifica o tipo
4. Cruza com o acervo e os procedimentos vigentes
5. Devolve orientação: o que é, para que serve, como usar, controles indispensáveis se couber, e a fonte
6. Se não reconhecer ou houver conflito, declara a lacuna e encaminha

As duas fotos atuais do APR `DD-VZ-HSM-SST-133-PT` têm listas de riscos críticos ligeiramente diferentes. As duas ficam no acervo até a unidade confirmar a revisão vigente.

### 7. Calendário e prazos

Eventos e prazos nascem como seed com `dateStatus: "to_validate"`. Extração gera sugestão editorial, nunca publicação automática.

### 8. Emergência

Canais internos só entram com lista oficial versionada.

## Como uma consulta vira resposta

1. Aplicar a constituição da IA
2. Normalizar a pergunta ou o texto lido na foto
3. Detectar intenção, tipo de documento e criticidade
4. Consultar memória já validada pelo uso, se houver
5. Buscar no acervo oficial
6. Reordenar com o reforço de fonte aprendido no uso
7. Montar a frase curta com lastro na fonte
8. Criticar a resposta: tamanho, fragmento, cabeçalho, lastro e telefone inventado
9. Se o acervo não achar nada, consultar referência pública de forma invisível
10. Se ainda não houver base, pedir esclarecimento
11. Registrar o episódio
12. Aprender com Sim / Ainda não

```mermaid
flowchart TD
  pergunta[Pergunta] --> memoria{Memória útil?}
  memoria -->|sim| critica[Crítica]
  memoria -->|não| acervo[Acervo]
  acervo -->|achou| critica
  acervo -->|não achou| web[Internet invisível]
  web -->|achou| critica
  web -->|não achou| esclarecer[Esclarecimento]
  critica --> resposta[Frase curta]
  resposta --> feedback[Sim / Ainda não]
  feedback --> memoriaNova[Atualiza memória ou lacuna]
```

## Como o assistente aprende

Pode aprender sinônimos, intenções, perguntas sem resposta, tipos de documento mal reconhecidos, fontes preferidas e cartões pouco úteis.

Não pode aprender sozinho nova regra, data, telefone, responsável ou aprovação de atividade.

Cada Ainda não vira lacuna na fila editorial. Um humano publica, corrige ou recusa. O ciclo completo está em `12-ia-e-aprendizado.md`.

## Catálogo atual

`acervo/catalogo.json` lista cada original oficial. Todos os documentos do acervo são o padrão da Nexa.
