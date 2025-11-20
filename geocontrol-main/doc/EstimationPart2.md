# Project Estimation part 2



Goal of this document is to compare actual effort and size of the project, vs the estimates made in task1.

## Computation of size

To compute the lines of code use cloc    
To install cloc:  
           `npm install -g cloc`   
On Windows, also a perl interpreter needs to be installed. You find it here https://strawberryperl.com/  
To run cloc  
           `cloc <directory containing ts files> --include-lang=TypeScript`  
As a result of cloc collect the *code* value (rightmost column of the result table)  
        

Compute two separate values of size  
-LOC of production code     `cloc <Geocontrol\src> --include-lang=TypeScript`  
-LOC of test code      `cloc <GeoControl\test> --include-lang=TypeScript`  


## Computation of effort 
From timesheet.md sum all effort spent, in **ALL** activities (task1, task2, task3) at the end of the project on June 7. Exclude task4

effort = 188 hour

## Computation of productivity

productivity = ((LOC of production code)+ (LOC of test code)) / effort= (2574+4759)/188 = 39 loc / hour


## Comparison

|                                        | Estimated (end of task 1) | Actual (june 7, end of task 3)|
| -------------------------------------------------------------------------------- | -------- |----|
| production code size |  unknown   | 2574| 
| test code size | unknown     | 4759| 
| total size  |       1630     |7333|
| effort |     163              | 188|
| productivity  | 10 loc / hour | 39 loc / hour|


Report, as estimate of effort, the value obtained via activity decomposition technique.

La tabella di comparison mette a confronto le stime iniziali con i dati raccolti al termine del progetto, evidenziando i seguenti aspetti:

Per le prime due righe non si possono fare confronti in quanto i dati della prima colonna non sono noti.

- **Dimensione totale del codice**  
  - **Stima iniziale (Estimated):** 1630 LOC  
  - **Valore reale (Actual):** 7333 LOC  
  La crescita complessiva del codice risulta notevole, principalmente per via della forte espansione del codice di test.

- **Effort (ore di lavoro)**  
  - **Stima iniziale (Estimated):** 163 ore  
  - **Effettivo (Actual):** 188 ore  
  L’effort effettivamente speso è superiore alla stima iniziale, con 188 ore rispetto alle 163 previste.

- **Produttività**  
  - **Stima iniziale (Estimated):** 10 LOC/ora  
  - **Valore reale (Actual):** 39 LOC/ora  
  La produttività finale, misurata in LOC per ora, è molto superiore alla stima iniziale, segnalando che per ogni ora di lavoro sono stati prodotti 39 LOC anziché i 10 previsti.

**In sintesi**, sebbene la stima iniziale prevedesse un effort di 163 ore, quello effettivo ha raggiunto le 188 ore. La marcata differenza tra le stime e i valori reali, in particolare per il codice di test, ha determinato una produttività estremamente elevata (39 LOC/ora contro i 10 stimati), evidenziando una notevole crescita della complessità e della quantità di codice prodotto nel progetto.