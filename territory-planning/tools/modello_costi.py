"""Modello costi/benefici del flusso FFGG (slide 10-12 del deck). Esegui: python3 modello_costi.py
Tutte le cifre sono ipotesi illustrative: sostituire con tempi e costi reali."""
RATE = dict(planner=350, area_manager=400, direzione=600, it_manager=500)   # euro / giorno
CICLI = 4                                                                   # territory planning l'anno
manuale = dict(planner=3, area_manager=1.5, direzione=0.5, it_manager=1)    # giorni a ciclo
flusso = dict(planner=0.5, area_manager=0.5, direzione=0.25, it_manager=0.25)
ciclo_man = sum(manuale[k] * RATE[k] for k in manuale)                      # 2450
ciclo_flu = sum(flusso[k] * RATE[k] for k in flusso)                        # 650
istat_man = 2 * RATE['planner']                  # confronto ISTAT riga per riga, a trimestre
istat_flu_mese = 0.25 * RATE['planner']          # esecuzione e revisione, al mese
errori_man, errori_flu, costo_errore = 2, 0.5, 1300                         # casi/anno, rework a caso
manutenzione_mese = 0.25 * RATE['it_manager']
UNA_TANTUM = 1400 + 1050 + 1000 + 500 + 500 + 50   # sviluppo, struttura, IT, validazione, DPO/Legal, IA
anno_man = CICLI * (ciclo_man + istat_man) + errori_man * costo_errore
anno_flu = CICLI * ciclo_flu + 12 * (istat_flu_mese + manutenzione_mese) + errori_flu * costo_errore
man, flu = [0], [UNA_TANTUM]
for m in range(1, 13):
    man.append(man[-1] + ((ciclo_man + istat_man + errori_man * costo_errore / CICLI) if m % 3 == 0 else 0))
    flu.append(flu[-1] + istat_flu_mese + manutenzione_mese + ((ciclo_flu + errori_flu * costo_errore / CICLI) if m % 3 == 0 else 0))
pareggio = next(m for m in range(13) if man[m] >= flu[m])
print(f"Una tantum €{UNA_TANTUM}; ciclo: €{ciclo_man} -> €{ciclo_flu} (risparmio €{ciclo_man-ciclo_flu})")
print(f"Anno a regime: manuale €{anno_man:.0f}, con flusso €{anno_flu:.0f}, risparmio €{anno_man-anno_flu:.0f}")
print(f"Pareggio al mese {pareggio}; risparmio netto 1° anno €{man[12]-flu[12]:.0f}")
