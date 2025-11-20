# Project Estimation

Date:

Version:

# Estimation approach

Consider the GeoControl project as described in the swagger, assume that you are going to develop the project INDEPENDENT of the deadlines of the course, and from scratch

# Estimate by size

###

|                                                                                                         | Estimate |
| ------------------------------------------------------------------------------------------------------- | -------- |
| NC = Estimated number of classes to be developed                                                        |    12    | 
| A = Estimated average size per class, in LOC                                                            |   150    |
| S = Estimated size of project, in LOC (= NC \* A)                                                       |   1800    |
| E = Estimated effort, in person hours (here use productivity 10 LOC per person hour)                    |    180    |
| C = Estimated cost, in euro (here use 1 person hour cost = 30 euro)                                     |   5400    |
| Estimated calendar time, in calendar weeks (Assume team of 4 people, 8 hours per day, 5 days per week ) |   1.125 week |

# Estimate by product decomposition

###

| component name       | Estimated effort (person hours) |
| -------------------- | ------------------------------- |
| requirement document |                35               |
| design document      |                 5                |
| code                 |                80                 |
| unit tests           |                20               |
| api tests            |                15                |
| management documents |                5                |

# Estimate by activity decomposition

###

| Activity name | Estimated effort (person hours) |
| ------------- | ------------------------------- |
| Classificazione dei requisiti | 7 |
| Documentazione requisiti | 30 |
| Previsione requisiti | 5 |
| Comprensione architettura del sistema | 2 |
| Definizione relazione tra moduli | 3 |
| Sviluppo codice | 80 |
| Creazione unit test e api test | 15 |
| Esecuzione unit test e api test | 6 |
| Revisione codice | 15 |
| **Totale** | **163** |





###

![Logo](./Immagini/gantt.png)

# Summary

Report here the results of the three estimation approaches. The estimates may differ. Discuss here the possible reasons for the difference

|                                    | Estimated effort | Estimated duration |
| ---------------------------------- | ---------------- | ------------------ |
| estimate by size                   |         180         | 1.125 weeks
| estimate by product decomposition  |     160             | 1.00 weeks
| estimate by activity decomposition |       163           | 1.019 weeks

Con le stime usate (by size , by product decomposition e activity decomposition) abbiamo trovato risultati molto simili tra loro. Tutti hanno circa una stima della durata di 1 settimana.  
Tra le varie metodologie, la stima basata sulla scomposizione per attività, pur essendo più complessa e dispendiosa in termini di tempo, risulta probabilmente la più affidabile. Essa consente di stimare in modo dettagliato le ore/persona richieste per ogni attività necessaria al completamento del progetto.  
Con il diagramma di Gantt è possibile avere una visualizzazione delle attività lungo tutta la durata del progetto. Esso offre una chiara visione della sequenza temporale delle attività, delle loro interdipendenze e della durata complessiva del progetto.
