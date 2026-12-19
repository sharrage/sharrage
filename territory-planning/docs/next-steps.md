# Next steps

| # | Passo | Responsabile proposto | Stato |
|---|---|---|---|
| 1 | Timeout e controllo del sito ISTAT | Business Transformation | Nel workflow v2 (da provare su n8n: `HEAD` verso istat.it) |
| 2 | Notifica se l'ISTAT non risponde | IT Manager | Nel workflow v2; manca la credenziale Slack (o Telegram / e-mail) |
| 3 | Avvio automatico mensile e storico baseline | Business Transformation | Storico baseline fatto nella v2; l'avvio programmato no |
| 4 | Ramo API più robusto (anno parametrico, ripiego su Excel) | Business Transformation | Da fare |
| 5 | Pilota su un'area con dati reali | Direzione Commerciale | Da fare |
| 6 | Analisi dell'infrastruttura ERP e CRM | IT Manager | Da fare |

**Perché l'avvio programmato non c'è ancora.** Il nodo finale `Mostra risultato` è una pagina di modulo: in un'esecuzione programmata non c'è nessuno a cui mostrarla. Prima serve un ramo che invii il riepilogo su Slack o e-mail.
