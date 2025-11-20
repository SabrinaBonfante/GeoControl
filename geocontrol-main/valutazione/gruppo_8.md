# Gruppo 8

**Voto progetto (somma 4 task):** 30.45

## Punteggi Task 1
Criteri di valutazione:
- Business model: 2 %
- Stakeholders: 1 %
- Context diagram: 9 %
- Interfaces: 7 %
- Personas: 2 %
- Stories: 2 %
- Functional requirements (FR): 15 %
- Non‑functional requirements (NFR): 10 %
- Use cases: 10 %
- UCD (User‑Centered Design): 10 %
- Glossario: 10 %
- System design: 5 %
- Deployment diagram: 5 %
- Estimate by size: 3 %
- Product decomposition: 3 %
- Activity decomposition: 3 %
- Summary: 1 %
- Timesheet: 2 %

|   Gruppo |   Business model |   Stakeholders |   Context diagram |   Interfaces |   Personas |   Stories |   FR |   NFR |   Use cases |   UCD |   Glossario |   System design |   Deployment diagram |   est by size |   product decomposition |   activity decomposition |   summary |   timesheet | 8   |   punti |
|---------:|-----------------:|---------------:|------------------:|-------------:|-----------:|----------:|-----:|------:|------------:|------:|------------:|----------------:|---------------------:|--------------:|------------------------:|-------------------------:|----------:|------------:|:----|--------:|
|        8 |               75 |             90 |               100 |           90 |         50 |        50 |   95 |    90 |          75 |    80 |          80 |              75 |                   75 |           100 |                     100 |                       80 |       100 |         100 |     |    6.83 |

## Commenti Task 1
|   Gruppo | Commento Business model                                                  | Commento Stakeholders                                                                                              | Commento Context diagram   | Commento Interfaces        | Commento Personas   | Commento Stories                                        | Commento FR       | Commento NFR                                                                                           | Commento Use cases                                                                                              | Commento UCD                                                         | Commento Glossario   | Commento System design                               | Commento Deployment diagram   | Commento est by size   | Commento product decomposition   | Commento activity decomposition                       | Commento summary   |
|---------:|:-------------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------------|:---------------------------|:---------------------------|:--------------------|:--------------------------------------------------------|:------------------|:-------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------------------|:---------------------------------------------------------------------|:---------------------|:-----------------------------------------------------|:------------------------------|:-----------------------|:---------------------------------|:------------------------------------------------------|:-------------------|
|        8 | non c e traccia della commessa iniziale, che e la prima fonte di revenue | prolisso, tutti i clienti sono un unico stakeholder, la definizione delgi stakeholders non è un'analisi di mercato |                            | manca interfaccia api rest | solo viewer         | mancano operators e admin, non c e alerting nel sistema | non c 'è alerting | il secondo NFR sull'availability contraddice il primo (6 misure = 1 ora, << 0.5% del tempo di un anno) | manca corrispondenza con FR, use cases non basati su reali funzionalità, cattiva orgnaizzazione degli use cases | illeggibile, non esiste un file di misurazioni, sono inviate via API | relazioni confuse    | server non è system, oggetti di rete non sono system | manca front end e artifacts   |                        |                                  | nessuna parallelizzazione, scomposizione non adeguata |                    |

## Punteggi Task 2
**Griglia valutazione Acceptance Test:**

| Failure | Percentuale |
|:-------|:-----------|
| 0       | 100% |
| 1‑5     | 95%  |
| 6‑20    | 90%  |
| 21‑40   | 80%  |
| 41‑60   | 70%  |
| 61‑80   | 60%  |
| 81‑100  | 50%  |
| 101‑149 | 30%  |
| 150‑200 | 20%  |

|   Gruppo |   Statement Coverage |   Branch Coverage |   Function Coverage |   Line Coverage |   #Fails Acceptance |   pt_Statement Cov |   pt_Branch Coverage |   pt_Function Coverage |   pt_Line Coverage |   fail_pct |   pt_acceptances |   punti |
|---------:|---------------------:|------------------:|--------------------:|----------------:|--------------------:|-------------------:|---------------------:|-----------------------:|-------------------:|-----------:|-----------------:|--------:|
|        8 |                   95 |             81.13 |               92.22 |           95.29 |                   2 |               1.62 |                 1.38 |                   1.57 |               1.62 |       0.95 |             9.69 |   15.87 |

## Punteggi Task 3
**Griglia valutazione Task 3 (linee modificate → percentuale):**

| Intervallo | Percentuale |
|:-----------|:-----------|
| 0             | 100% |
| 1‑50          | 95%  |
| 51‑100        | 90%  |
| 101‑200       | 80%  |
| 201‑300       | 70%  |
| 301‑400       | 60%  |
| 401‑500       | 50%  |
| 501‑600       | 40%  |
| 601‑700       | 30%  |
| 801‑900       | 20%  |
| 901‑1000      | 10%  |

|   Gruppo |   Insertions |   Deletions |   Totale |   pct_total |   points5 |
|---------:|-------------:|------------:|---------:|------------:|----------:|
|        8 |            2 |           0 |        2 |        0.95 |      4.75 |

## Punteggi Task 4
|   Gruppo |   Docker |   punti |
|---------:|---------:|--------:|
|        8 |      100 |       3 |

## Contributo Studenti
Il coefficiente di contributo di ciascun studente si basa sulla percentuale di commit effettuati nel proprio gruppo (`commit / totale_commit`).
Gruppo di **4 persone** – soglie del coefficiente:
- oltre 75 % → 1.5
- 51‑75 % → 1.3
- 36‑50 % → 1.1
- 15‑35 % → 1.0
- 10‑14 % → 0.9
- 5‑9 % → 0.8
- 0‑4 % → 0.6

Gruppo di **3 persone** – soglie:
- oltre 75 % → 1.5
- 61‑75 % → 1.2
- 41‑60 % → 1.1
- 20‑40 % → 1.0
- 5‑9 % → 0.8
- 0‑4 % → 0.6

Il coefficiente catme pesa 0.8, quello dei commit 0.2, poi si scala in modo che il valore più alto del gruppo valga 1 e gli altri proporzionalmente.

|     ID | Cognome   | Nome      |   coefficiente catme |   commit |   coefficiente commit |   coefficiente progetto scalato |
|-------:|:----------|:----------|---------------------:|---------:|----------------------:|--------------------------------:|
| 338561 | FERRONI   | ALEX      |                 1.02 |       41 |                   1   |                            0.99 |
| 337182 | BORRELLI  | FRANCESCO |                 1.03 |       52 |                   1   |                            1    |
| 342726 | FEIRA     | GEREMIA   |                 1    |       17 |                   0.9 |                            0.96 |
| 343496 | BONFANTE  | SABRINA   |                 1    |       46 |                   1   |                            0.98 |

## Calcolo voti individuali
Per ciascun appello: `0,6 × voto esame + 0,4 × voto progetto`.
- Se il voto esame è **< 18** il risultato è **INS** (insufficiente).
- Se il totale è **≥ 32,5** viene assegnato **30 L**.
- Gli studenti con `esperimento = 1` ricevono **+1 punto** sul voto finale dell’appello (senza superare 30).

## Voti Studenti
|     ID | Cognome   | Nome      |   voto progetto |   esperimento | voto primo appello   | voto finale primo appello   | voto secondo appello   | voto finale secondo appello   |
|-------:|:----------|:----------|----------------:|--------------:|:---------------------|:----------------------------|:-----------------------|:------------------------------|
| 338561 | FERRONI   | ALEX      |           30.15 |             1 | 27,77                | 30                          |                        |                               |
| 337182 | BORRELLI  | FRANCESCO |           30.45 |             0 | 23,17                | 27                          |                        |                               |
| 342726 | FEIRA     | GEREMIA   |           29.23 |             0 |                      |                             | 27,13                  | 28                            |
| 343496 | BONFANTE  | SABRINA   |           29.84 |             1 | 21,17                | 26                          |                        |                               |