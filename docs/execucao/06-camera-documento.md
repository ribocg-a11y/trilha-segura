# Câmera: entender qualquer documento

A foto da APR serviu de exemplo. O fluxo vale para qualquer documento que o colaborador tenha na mão.

## Entrada

O botão **Usar câmera** fica no card **Entender um documento**, na página `/prazos`, na lente Colaborador. Ele aparece acima das abas Agora, Ciclos e entregas e Minhas ações.

A home e a busca não têm botão de câmera.

O card diz: “Fotografe ou envie um documento” e “Descubra rapidamente o que ele é, para que serve e quais cuidados podem estar relacionados.” A APR citada no rodapé do card é só o exemplo da tela. A câmera aceita qualquer documento.

## O que o App faz

1. O colaborador abre Prazos, permanece na lente Colaborador e toca em Usar câmera
2. Fotografa ou envia o documento e o App lê o texto da imagem
3. Identifica o tipo e o código, quando existirem
4. Cruza com o acervo, os procedimentos e os cartões vigentes
5. Valida revisão, unidade e escopo
6. Devolve orientação útil

## O que a orientação precisa responder

- O que é este documento
- Para que ele serve
- Como usá-lo
- Quais controles indispensáveis aparecem ou se aplicam
- O que conferir antes de seguir
- Qual a fonte oficial
- Quando parar e procurar uma pessoa

## Limites

- A foto não aprova atividade
- A foto não substitui o original vigente
- Documento ilegível, conflitante ou fora do acervo gera lacuna e encaminhamento
- Dado pessoal na foto não entra em relatório aberto de ADM

## Persistência

A leitura fica registrada em `document_readings`, ligada à foto temporária e à interação. O ADM vê volume, tipos mais fotografados e falhas de reconhecimento, sem expor o conteúdo pessoal da imagem.
