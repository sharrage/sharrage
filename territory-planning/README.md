# Italy Territory Planning · controllo mensile territori ISTAT

Progetto del gruppo FFGG (Gerald Sharra, Federica Lamarte, Francesca Testai, Giordano Formentin).
Un flusso n8n confronta i dati ISTAT (file Excel o API) con una baseline approvata, mostra le variazioni in una dashboard e aggiorna la baseline solo dopo l'approvazione.

## Contenuto

| Cartella | Cosa c'è |
|---|---|
| `workflows/` | Export n8n: `v1` (versione presentata) e `v2` (con i miglioramenti sotto) |
| `presentations/` | Deck: `v5 (team)` è l'originale del gruppo, `v4` e `v6` sono le versioni con costi/benefici, RACI e Next steps |
| `docs/` | Feedback dei professori e Next steps con stato di avanzamento |
| `tests/` | Test dei nodi Code del workflow v2 (`node tests/baseline-versioning.test.js`) |
| `tools/` | `modello_costi.py`: il calcolo dietro le slide dei costi |

## Cosa cambia nel workflow v2

1. **Baseline versionata** (feedback dei professori): ogni aggiornamento salva una *nuova versione* in stato `in_corso`, la rilegge, e la rende `attiva` solo se le righe sono tutte presenti. La versione precedente resta `archiviata` (se ne conservano 2). Niente più "svuota e poi salva".
2. **Interruzione sicura**: se il salvataggio si ferma a metà, la versione attiva non cambia e il confronto si può ripetere con l'ultima baseline approvata. I salvataggi interrotti vengono ripuliti al giro successivo.
3. **Controllo del sito ISTAT** nel ramo API: verifica rapida (15 s) prima dei download, stop esplicito se non risponde; timeout del CSV ridotto a 60 s.
4. **Notifica degli errori**: `Error Trigger` → messaggio → Slack. Il nodo Slack è spento finché non si collegano le credenziali (in n8n non ce ne sono).
5. **Migrazione una tantum**: un nodo manuale marca le righe già presenti come versione attiva `v0-iniziale`.

### Prima di usare la v2
La tabella dati `istat_baseline` deve avere due colonne in più, entrambe di tipo `string`: `versione` e `stato`. Poi si importa `workflows/ffgg-controllo-territori-istat.v2.json` e si esegue una volta il nodo **Migrazione una tantum**.

### Stato dei test
- Testata la logica dei nodi Code (9 test, `tests/`), compresa l'interruzione del salvataggio.
- **Non testati su un'istanza n8n**: le operazioni sulle data table (filtri, update, delete) e la richiesta `HEAD` verso il sito ISTAT. Vanno provati in n8n, vedi `docs/next-steps.md`.

## Costi e benefici (ipotesi illustrative)
Una tantum circa €4.500 · risparmio €1.800 a ogni ciclo trimestrale · pareggio dopo circa 6 mesi · circa €9.400 l'anno a regime. Dettagli e ipotesi in `tools/modello_costi.py`.
