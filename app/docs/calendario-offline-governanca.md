# Calendário Vazante — sincronização offline e governança editorial

## Escopo da primeira implementação

A rota `/calendario` usa dados seed locais e todos os registros estão marcados como `dateStatus: "to_validate"`. O protótipo permite consultar os candidatos, filtrar por categoria, abrir detalhes e salvar alertas voluntários. Nenhum seed representa uma data oficial publicada.

Os candidatos atuais vêm dos materiais recebidos e precisam de validação local: relatório mensal de SSMA e evidências, avaliação trimestral, comunicação de incidentes em até 24h, Agenda do Líder, PAE/simulado/evacuação e SIPAT/campanhas da unidade.

## Regras de sincronização offline

1. **Leitura local primeiro.** A lista seed e os alertas salvos ficam disponíveis mesmo quando a conexão não está disponível. Em produção, o próximo passo é mover os seeds aprovados para Cache Storage e os dados de usuário para IndexedDB.

2. **Ação voluntária gera uma operação local.** Salvar ou remover um alerta altera imediatamente a interface e cria uma operação com `mutationId`, `type`, `eventId` e `createdAt` na fila local.

3. **A fila é idempotente.** O servidor deve aceitar `mutationId` como chave de deduplicação. Repetir o envio da mesma operação não pode criar dois alertas nem duas alterações de histórico.

4. **A fila é ordenada por criação.** Operações do mesmo usuário e evento são enviadas na ordem em que foram criadas. Quando houver `UPSERT_REMINDER` seguido de `REMOVE_REMINDER`, o estado final esperado é removido.

5. **Sem perda quando a conexão cai.** Se o envio falhar, a operação permanece na fila local com o conteúdo já visível para o usuário. A interface informa “aguardando sincronização” e não simula sucesso remoto.

6. **Retorno online exige reconciliação.** Ao voltar a conexão, o cliente envia as operações pendentes, recebe confirmação por `mutationId` e só então remove itens da fila. Falhas transitórias usam nova tentativa controlada; erros de permissão ou conflito viram mensagem acionável.

7. **Conflito de conteúdo não é resolvido silenciosamente.** Se um evento foi cancelado, expirou ou mudou de escopo, o servidor devolve a versão vigente. O cliente atualiza o cache, preserva o histórico e informa o usuário antes de manter ou remover o alerta.

8. **Eventos cancelados não reativam alertas.** Um evento com `status: cancelled` não pode gerar novo lembrete. Alertas existentes recebem estado cancelado e não são disparados novamente.

9. **Fuso horário explícito.** Timestamps são armazenados em UTC. A exibição usa o fuso oficial da Unidade Vazante. “Até o 5º dia útil” não vira um timestamp sem calendário de feriados validado.

10. **Cache com versão.** O cache do calendário deve carregar `contentVersion`, `validFrom`, `validUntil` e `updatedAt`. Conteúdo expirado não pode ser apresentado como orientação vigente.

## Governança editorial dos eventos extraídos

O pipeline de ingestão apenas sugere. Ele cria um item de fila editorial com documento, revisão, página, trecho, checksum, periodicidade detectada, tipo sugerido, escopo provável e confiança da extração. Não cria publicação automática.

O editor deve classificar cada ocorrência como `event`, `deadline`, `rule` ou `checklist_trigger`. “Incidentes em 24h”, por exemplo, pode ser uma regra/SLA e não uma ocorrência de agenda.

A publicação exige fonte, página ou item, dono do conteúdo, suplente, escopo, público, vigência, fuso, status e data confirmada ou estado explícito `to_validate`. Se qualquer campo faltar, o registro permanece em rascunho ou em revisão.

Fluxo obrigatório:

```text
fonte recebida → extração → fila editorial → revisão técnica
→ validação local da agenda → aprovação → publicação
→ atualização/cancelamento → arquivamento
```

A revisão técnica confere o trecho original e a página. A validação local confirma data, horário, local/canal, público, responsável, recorrência e calendário de feriados. A aprovação confirma que o evento pode ser mostrado para contratadas. Cada alteração gera uma entrada em `calendar_changes` com autor, motivo, valor anterior, valor novo e horário.

## Regras de publicação

- Nunca inventar data, contato, local, responsável, feriado ou consequência.
- Nunca ocultar a fonte no cartão ou no detalhe.
- Nunca converter periodicidade em data fixa sem regra oficial.
- Nunca apagar um evento alterado; criar nova versão e preservar o histórico.
- Cancelamento precisa de motivo e deve atualizar alertas salvos.
- Conteúdo fora da vigência não aparece como vigente.
- Escopo por unidade e contratada deve ser aplicado antes da exibição.
- Conteúdo de piloto deve permanecer identificado como piloto até aprovação.

## Critérios de aceite desta etapa

A implementação é considerada correta quando o usuário consegue abrir `/calendario`, identificar que os seis seeds estão pendentes de validação, filtrar por categoria, abrir a fonte, salvar um alerta offline, recarregar a página sem perder o alerta, visualizar a fila pendente e sincronizar sem duplicação ao restaurar a conexão.
