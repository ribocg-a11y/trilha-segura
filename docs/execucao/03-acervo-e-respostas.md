# Acervo, armazenamento e respostas

O App só responde bem se o acervo estiver separado em camadas. Original, texto extraído, cartão publicado e foto de consulta não se misturam.

## Camadas

### 1. Originais imutáveis

PDFs e fotos ficam em object storage privado. No desenvolvimento, a cópia de trabalho está em `acervo/originais/`.

Cada original tem código, revisão, SHA-256, unidade, escopo e status: `received`, `pilot`, `to_validate`, `published`, `superseded`, `expired`.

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

1. Normalizar a pergunta ou o texto lido na foto
2. Detectar intenção, tipo de documento e criticidade
3. Buscar lexical e semanticamente no acervo
4. Filtrar empresa, unidade, contrato, etapa, papel e vigência
5. Reordenar: emergência, controles críticos, regra da unidade, contrato/etapa, fonte vigente, intenção, léxico, material educativo
6. Montar o resumo com controles indispensáveis na frente, quando couber
7. Citar a fonte
8. Se a confiança for baixa, a fonte estiver vencida ou houver conflito: declarar a lacuna e encaminhar
9. Registrar pergunta, foto, intenção, resultados, confiança e desfecho

## Como o assistente aprende

Pode aprender sinônimos, intenções, perguntas sem resposta, tipos de documento mal reconhecidos e cartões pouco úteis.

Não pode aprender sozinho nova regra, data, telefone, responsável ou aprovação de atividade.

Cada lacuna vira item na fila editorial. Um humano publica, corrige ou recusa.

## Catálogo atual

`acervo/catalogo.json` lista cada original recebido. Nada nesse catálogo está publicado como regra vigente do App.
