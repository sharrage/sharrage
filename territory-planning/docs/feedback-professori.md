# Feedback dei professori

**01 · Cosa ha funzionato.** Confronto ripetibile fra dati ISTAT e baseline approvata, con le stesse regole da file o API (superato lo scoglio dell'integrazione API ISTAT). La dashboard rende le variazioni verificabili, la baseline si aggiorna su approvazione, la RACI chiarisce chi propone, approva e applica, la slide costi-benefici è convincente anche per il board, con un impianto scalabile su qualsiasi ERP o CRM.

**02 · Osservazione concreta.** Quando cambia il codice di un comune, l'abbinamento univoco per nome e regione evita di segnalarlo come scomparso e nuovo. Individuato un punto fragile: l'aggiornamento della baseline svuota prima del nuovo salvataggio.

**03 · Prossimo passo.** Salvare una nuova versione della baseline e renderla attiva solo dopo aver verificato il salvataggio, conservando quella precedente. Provare un'interruzione durante l'aggiornamento e verificare che sia ancora possibile ripetere il confronto con l'ultima versione approvata.

## Come è stato recepito (workflow v2)
| Richiesta | Nodi |
|---|---|
| Nuova versione, attiva solo dopo la verifica | `Righe da salvare` → `Salva nuova versione` → `Rileggi versione salvata` → `Controlla salvataggio` → `Attiva nuova versione` |
| Conservare la precedente | `Archivia versioni precedenti`, `Versioni da eliminare` (ne tiene 2) |
| Prova di interruzione | `tests/baseline-versioning.test.js` (logica); prova su n8n da fare, vedi sotto |

### Prova di interruzione da fare su n8n
1. Con una baseline attiva, avviare `Aggiorna baseline` e fermare l'esecuzione dopo `Salva nuova versione` (o far fallire `Controlla salvataggio`).
2. Verificare nella tabella: righe nuove in stato `in_corso`, righe precedenti ancora `attiva`.
3. Lanciare `Carica file ISTAT`: il confronto usa la versione attiva di prima.
4. Rifare `Aggiorna baseline`: la versione interrotta viene eliminata e la nuova si attiva.
