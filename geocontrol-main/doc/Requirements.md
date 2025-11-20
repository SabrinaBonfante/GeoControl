# Requirements Document - GeoControl

Date:

Version: V1 - description of Geocontrol as described in the swagger

| Version number | Change |
| :------------: | :----: |
|                |        |

# Contents

- [Requirements Document - GeoControl](#requirements-document---geocontrol)
- [Contents](#contents)
- [Informal description](#informal-description)
- [Business model](#business-model)
- [Stakeholders](#stakeholders)
- [Context Diagram and interfaces](#context-diagram-and-interfaces)
  - [Context Diagram](#context-diagram)
  - [Interfaces](#interfaces)
- [Stories and personas](#stories-and-personas)
- [Functional and non functional requirements](#functional-and-non-functional-requirements)
  - [Functional Requirements](#functional-requirements)
  - [Non Functional Requirements](#non-functional-requirements)
- [Use case diagram and use cases](#use-case-diagram-and-use-cases)
  - [Use case diagram](#use-case-diagram)
  - [Caso d'uso 1, UC1: Autenticazione Utente (Amministratore)](#caso-duso-1-uc1-autenticazione-utente-amministratore)
    - [Scenario 1.1: Login Amministratore Riuscito](#scenario-11-login-amministratore-riuscito)
    - [Scenario 1.2: Login Amministratore Fallito](#scenario-12-login-amministratore-fallito)
    - [Scenario 1.3: Errore Token Non Valido o Scaduto](#scenario-13-errore-token-non-valido-o-scaduto)
  - [Caso d'uso 2, UC2: Autenticazione Utente (Operatore)](#caso-duso-2-uc2-autenticazione-utente-operatore)
    - [Scenario 2.1: Login Operatore Riuscito](#scenario-21-login-operatore-riuscito)
    - [Scenario 2.2: Login Operatore Fallito](#scenario-22-login-operatore-fallito)
    - [Scenario 2.3: Errore Token Non Valido o Scaduto](#scenario-23-errore-token-non-valido-o-scaduto)
    - [Scenario 2.4: Errore Permessi Insufficienti](#scenario-24-errore-permessi-insufficienti)
  - [Caso d'uso 3, UC3: Autenticazione Utente (Visualizzatore)](#caso-duso-3-uc3-autenticazione-utente-visualizzatore)
    - [Scenario 3.1: Login Visualizzatore Riuscito](#scenario-31-login-visualizzatore-riuscito)
    - [Scenario 3.2: Login Visualizzatore Fallito](#scenario-32-login-visualizzatore-fallito)
    - [Scenario 3.3: Errore Token Non Valido o Scaduto](#scenario-33-errore-token-non-valido-o-scaduto)
    - [Scenario 3.4: Errore Permessi Insufficienti](#scenario-34-errore-permessi-insufficienti)
  - [Caso d'uso 4, UC4: Gestione Utenti](#caso-duso-4-uc4-gestione-utenti)
    - [Scenario 4.1: Creazione Nuovo Utente](#scenario-41-creazione-nuovo-utente)
    - [Scenario 4.2: Modifica Utente](#scenario-42-modifica-utente)
    - [Scenario 4.3: Eliminazione Utente](#scenario-43-eliminazione-utente)
    - [Scenario 4.4: Tentativo Eliminazione Proprio Account](#scenario-44-tentativo-eliminazione-proprio-account)
    - [Scenario 4.5: Errore Username Già Utilizzato](#scenario-45-errore-username-già-utilizzato)
  - [Caso d'uso 5, UC5: Gestione Rete (Amministratore)](#caso-duso-5-uc5-gestione-rete-amministratore)
    - [Scenario 5.1: Creazione Nuova Rete](#scenario-51-creazione-nuova-rete)
    - [Scenario 5.2: Modifica Rete](#scenario-52-modifica-rete)
    - [Scenario 5.3: Eliminazione Rete](#scenario-53-eliminazione-rete)
    - [Scenario 5.4: Tentativo Eliminazione Rete con Gateway](#scenario-54-tentativo-eliminazione-rete-con-gateway)
    - [Scenario 5.5: Errore Codice Rete Già Esistente](#scenario-55-errore-codice-rete-già-esistente)
  - [Caso d'uso 6, UC6: Gestione Rete (Operatore)](#caso-duso-6-uc6-gestione-rete-operatore)
    - [Scenario 6.1: Creazione Nuova Rete](#scenario-61-creazione-nuova-rete)
    - [Scenario 6.2: Modifica Rete](#scenario-62-modifica-rete)
    - [Scenario 6.3: Eliminazione Rete](#scenario-63-eliminazione-rete)
    - [Scenario 6.4: Tentativo Eliminazione Rete con Gateway](#scenario-64-tentativo-eliminazione-rete-con-gateway)
    - [Scenario 6.5: Errore Codice Rete Già Esistente](#scenario-65-errore-codice-rete-già-esistente)
  - [Caso d'uso 7, UC7: Gestione Gateway (Amministratore)](#caso-duso-7-uc7-gestione-gateway-amministratore)
    - [Scenario 7.1: Registrazione Nuovo Gateway](#scenario-71-registrazione-nuovo-gateway)
    - [Scenario 7.2: Modifica Gateway](#scenario-72-modifica-gateway)
    - [Scenario 7.3: Eliminazione Gateway](#scenario-73-eliminazione-gateway)
    - [Scenario 7.4: Errore MAC Address Gateway Già Esistente](#scenario-74-errore-mac-address-gateway-già-esistente)
    - [Scenario 7.5: Errore Gateway Collegato a Rete Inesistente](#scenario-75-errore-gateway-collegato-a-rete-inesistente)
  - [Caso d'uso 8, UC8: Gestione Gateway (Operatore)](#caso-duso-8-uc8-gestione-gateway-operatore)
    - [Scenario 8.1: Registrazione Nuovo Gateway](#scenario-81-registrazione-nuovo-gateway)
    - [Scenario 8.2: Modifica Gateway](#scenario-82-modifica-gateway)
    - [Scenario 8.3: Eliminazione Gateway](#scenario-83-eliminazione-gateway)
    - [Scenario 8.4: Errore MAC Address Gateway Già Esistente](#scenario-84-errore-mac-address-gateway-già-esistente)
    - [Scenario 8.5: Errore Gateway Collegato a Rete Inesistente](#scenario-85-errore-gateway-collegato-a-rete-inesistente)
  - [Caso d'uso 9, UC9: Gestione Sensori (Amministratore)](#caso-duso-9-uc9-gestione-sensori-amministratore)
    - [Scenario 9.1: Registrazione Nuovo Sensore](#scenario-91-registrazione-nuovo-sensore)
    - [Scenario 9.2: Modifica Sensore](#scenario-92-modifica-sensore)
    - [Scenario 9.3: Eliminazione Sensore](#scenario-93-eliminazione-sensore)
    - [Scenario 9.4: Errore MAC Address Sensore Già Esistente](#scenario-94-errore-mac-address-sensore-già-esistente)
    - [Scenario 9.5: Errore Sensore Collegato a Gateway Inesistente](#scenario-95-errore-sensore-collegato-a-gateway-inesistente)
  - [Caso d'uso 10, UC10: Gestione Sensori (Operatore)](#caso-duso-10-uc10-gestione-sensori-operatore)
    - [Scenario 10.1: Registrazione Nuovo Sensore](#scenario-101-registrazione-nuovo-sensore)
    - [Scenario 10.2: Modifica Sensore](#scenario-102-modifica-sensore)
    - [Scenario 10.3: Eliminazione Sensore](#scenario-103-eliminazione-sensore)
    - [Scenario 10.4: Errore MAC Address Sensore Già Esistente](#scenario-104-errore-mac-address-sensore-già-esistente)
    - [Scenario 10.5: Errore Sensore Collegato a Gateway Inesistente](#scenario-105-errore-sensore-collegato-a-gateway-inesistente)
  - [Caso d'uso 11, UC11: Inserimento Misurazioni](#caso-duso-11-uc11-inserimento-misurazioni)
    - [Scenario 11.1: Inserimento Manuale Misurazione](#scenario-111-inserimento-manuale-misurazione)
    - [Scenario 11.2: Importazione File Misurazioni](#scenario-112-importazione-file-misurazioni)
    - [Scenario 11.3: Tentativo Inserimento Misurazione con Timestamp Duplicato](#scenario-113-tentativo-inserimento-misurazione-con-timestamp-duplicato)
    - [Scenario 11.4: Conversione Timestamp in UTC](#scenario-114-conversione-timestamp-in-utc)
    - [Scenario 11.5: Errore Formato Dati Invalido](#scenario-115-errore-formato-dati-invalido)
  - [Caso d'uso 12, UC12: Visualizzazione Misurazioni (Amministratore)](#caso-duso-12-uc12-visualizzazione-misurazioni-amministratore)
    - [Scenario 12.1: Visualizzazione Storico Misurazioni](#scenario-121-visualizzazione-storico-misurazioni)
    - [Scenario 12.2: Esportazione Misurazioni](#scenario-122-esportazione-misurazioni)
    - [Scenario 12.3: Nessun Dato Disponibile](#scenario-123-nessun-dato-disponibile)
    - [Scenario 12.4: Visualizzazione Timestamp in UTC](#scenario-124-visualizzazione-timestamp-in-utc)
    - [Scenario 12.5: Errore Sensore Inesistente](#scenario-125-errore-sensore-inesistente)
    - [Scenario 12.6: Errore Autenticazione Non Valida](#scenario-126-errore-autenticazione-non-valida)
    - [Scenario 12.7: Errore Interno del Server](#scenario-127-errore-interno-del-server)
  - [Caso d'uso 13, UC13: Visualizzazione Misurazioni (Operatore)](#caso-duso-13-uc13-visualizzazione-misurazioni-operatore)
    - [Scenario 13.1: Visualizzazione Storico Misurazioni](#scenario-131-visualizzazione-storico-misurazioni)
    - [Scenario 13.2: Esportazione Misurazioni](#scenario-132-esportazione-misurazioni)
    - [Scenario 13.3: Nessun Dato Disponibile](#scenario-133-nessun-dato-disponibile)
    - [Scenario 13.4: Visualizzazione Timestamp in UTC](#scenario-134-visualizzazione-timestamp-in-utc)
    - [Scenario 13.5: Errore Sensore Inesistente](#scenario-135-errore-sensore-inesistente)
    - [Scenario 13.6: Errore Autenticazione Non Valida](#scenario-136-errore-autenticazione-non-valida)
    - [Scenario 13.7: Errore Interno del Server](#scenario-137-errore-interno-del-server)
  - [Caso d'uso 14, UC14: Visualizzazione Misurazioni (Visualizzatore)](#caso-duso-14-uc14-visualizzazione-misurazioni-visualizzatore)
    - [Scenario 14.1: Visualizzazione Storico Misurazioni](#scenario-141-visualizzazione-storico-misurazioni)
    - [Scenario 14.2: Esportazione Misurazioni](#scenario-142-esportazione-misurazioni)
    - [Scenario 14.3: Nessun Dato Disponibile](#scenario-143-nessun-dato-disponibile)
    - [Scenario 14.4: Visualizzazione Timestamp in UTC](#scenario-144-visualizzazione-timestamp-in-utc)
    - [Scenario 14.5: Errore Sensore Inesistente](#scenario-145-errore-sensore-inesistente)
    - [Scenario 14.6: Errore Autenticazione Non Valida](#scenario-146-errore-autenticazione-non-valida)
    - [Scenario 14.7: Errore Interno del Server](#scenario-147-errore-interno-del-server)
  - [Caso d'uso 15, UC15: Analisi Statistica (Amministratore)](#caso-duso-15-uc15-analisi-statistica-amministratore)
    - [Scenario 15.1: Identificazione Outlier](#scenario-151-identificazione-outlier)
    - [Scenario 15.2: Visualizzazione Outlier con Thresholds](#scenario-152-visualizzazione-outlier-con-thresholds)
    - [Scenario 15.3: Errore Dati Insufficienti per Analisi Statistica](#scenario-153-errore-dati-insufficienti-per-analisi-statistica)
    - [Scenario 15.4: Errore Sensore Inesistente](#scenario-154-errore-sensore-inesistente)
    - [Scenario 15.5: Errore Autenticazione Non Valida](#scenario-155-errore-autenticazione-non-valida)
    - [Scenario 15.6: Errore Interno del Server](#scenario-156-errore-interno-del-server)
  - [Caso d'uso 16, UC16: Analisi Statistica (Operatore)](#caso-duso-16-uc16-analisi-statistica-operatore)
    - [Scenario 16.1: Identificazione Outlier](#scenario-161-identificazione-outlier)
    - [Scenario 16.2: Visualizzazione Outlier con Thresholds](#scenario-162-visualizzazione-outlier-con-thresholds)
    - [Scenario 16.3: Errore Dati Insufficienti per Analisi Statistica](#scenario-163-errore-dati-insufficienti-per-analisi-statistica)
    - [Scenario 16.4: Errore Sensore Inesistente](#scenario-164-errore-sensore-inesistente)
    - [Scenario 16.5: Errore Autenticazione Non Valida](#scenario-165-errore-autenticazione-non-valida)
    - [Scenario 16.6: Errore Interno del Server](#scenario-166-errore-interno-del-server)
  - [Caso d'uso 17, UC17: Analisi Statistica (Visualizzatore)](#caso-duso-17-uc17-analisi-statistica-visualizzatore)
    - [Scenario 17.1: Identificazione Outlier](#scenario-171-identificazione-outlier)
    - [Scenario 17.2: Visualizzazione Outlier con Thresholds](#scenario-172-visualizzazione-outlier-con-thresholds)
    - [Scenario 17.3: Errore Dati Insufficienti per Analisi Statistica](#scenario-173-errore-dati-insufficienti-per-analisi-statistica)
    - [Scenario 17.4: Errore Sensore Inesistente](#scenario-174-errore-sensore-inesistente)
    - [Scenario 17.5: Errore Autenticazione Non Valida](#scenario-175-errore-autenticazione-non-valida)
    - [Scenario 17.6: Errore Interno del Server](#scenario-176-errore-interno-del-server)
- [Glossary](#glossary)
- [System Design](#system-design)
- [Deployment Diagram](#deployment-diagram)

# Informal description

GeoControl is a software system designed for monitoring physical and environmental variables in various contexts: from hydrogeological analyses of mountain areas to the surveillance of historical buildings, and even the control of internal parameters (such as temperature or lighting) in residential or working environments.

# Business Model
# Business Model di GeoControl

GeoControl è un’applicazione **B2B** (business-to-business) con applicazioni sia nel settore pubblico che in quello privato. Il modello di business può essere suddiviso in due principali categorie:

---

## Settore Pubblico

### Clienti
- Enti governativi  
- Comuni e Regioni  
- Agenzie ambientali  
- Protezione civile  

### Valore Offerto
- Monitoraggio del territorio per prevenire rischi idrogeologici  
- Tutela di edifici storici e infrastrutture sensibili  
- Gestione e salvaguardia delle risorse ambientali  

### Modello di Ricavo
- **Contratti di fornitura** con enti pubblici  
- **Finanziamenti e bandi** per progetti di digitalizzazione e sicurezza ambientale  
- **Canone annuale** per manutenzione e aggiornamenti  

---

## Settore Privato (PropTech, Industrial IoT, Smart Building)

### Clienti
- Aziende edili  
- Società di facility management  
- Industrie  
- Aziende agricole  
- Compagnie assicurative  

### Valore Offerto
- Controllo di parametri ambientali per ottimizzare la sicurezza  
- Gestione smart degli edifici per ridurre i rischi operativi  
- Manutenzione predittiva per ridurre i costi  

### Modello di Ricavo
- **Licenze software SaaS** (Software-as-a-Service)  
- **Servizi di consulenza** e personalizzazione  
- **Abbonamenti** per il monitoraggio e l’analisi dei dati  

---

### Conclusione
GeoControl si posiziona come una soluzione **versatile e modulare**, adattabile sia alle esigenze della pubblica amministrazione che a quelle del settore privato. L'integrazione di **sensori avanzati**, **analisi dei dati** e **monitoraggio continuo** rende il sistema un alleato strategico nella gestione di infrastrutture e territori.


# Stakeholders

| Stakeholder Name                            | Description |
| ----------------------------------------    |-------------------------------------------------------------------------------------------------------------|
| **Mountain Communities Union**              | Cliente iniziale e principale utilizzatore per il monitoraggio idrogeologico. |
| **Governi Locali**                          | Comuni e autorità regionali che utilizzano GeoControl per il monitoraggio ambientale e urbano. |
| **Imprese Private**                         | Aziende che impiegano il sistema per il monitoraggio industriale, l’edilizia smart e la gestione delle infrastrutture. |
| **Agenzie Ambientali**                      | Organizzazioni responsabili del monitoraggio climatico e ambientale. |
| **Enti di Conservazione del Patrimonio**    | Enti che utilizzano GeoControl per monitorare la stabilità strutturale degli edifici storici. |
| **Amministratori di Sistema**               | Personale IT responsabile della gestione e manutenzione della piattaforma GeoControl.(Admin, Operatore) |
| **Utenti Finali**                           | Scienziati, ingegneri e responsabili di impianto che usano i dati per analisi e decisioni operative. |
| **Fornitori di Hardware (Sensori & Gateway)**| Aziende che producono o distribuiscono dispositivi fisici, garantendo elevati standard tecnici. |










# Context Diagram and interfaces

## Context Diagram




![Logo](./Immagini/GeoControl10.drawio.png)
## Interfaces




|   Actor   | Logical Interface | Physical Interface |
| :-------: | :---------------: | :----------------: |
|   Utente  |         GUI       |  Smartphone/Pc     |
|   Admin   |         GUI       |        Pc          |
| Operatore |        GUI        |        Pc          |


# Stories and personas

**Persona 1 (Contadino)**:  
Giuseppe, 60 anni, agricoltore in una valle piemontese.
Ha bisogno di monitorare temperatura e umidità del suolo per proteggere i suoi raccolti.  
Story:  
Giuseppe, usando GeoControl dal suo smartphone, tiene sotto traccia i dati di umidità dei suoi campi. Notando un calo improvviso, decide così di attivare l'irrigazione automatica.

**Persona 2 (Protezione civile)**:  
Monica, 35 anni, operatrice della Protezione Civile. Ha bisogno di controllare le condizioni del terreno in una zona montuosa per prevenire frane e alluvioni.  
Story:  
Monica accede a GeoControl per visionare i dati dei sensori di una zona particolarmente a rischio. Notando un aumento dell’inclinazione del suolo oltre la soglia di sicurezza, decide di inviare una squadra per un sopralluogo immediato.

**Persona 3 (Alpinista)**:  
Marco, 29 anni, guida alpina ed esperto scalatore. Ha bisogno di controllare le condizioni meteo e il rischio valanghe prima di un'escursione.  
Story:  
Marco apre GeoControl per verificare i dati dei sensori di temperatura e neve su un percorso che deve affrontare con un gruppo di escursionisti. Notando un aumento del rischio valanghe, decide di rimandare la scalata.

**Persona 4 (Assicuratore)**:  
Giovanni, 45 anni, perito assicurativo. Ha bisogno di valutare il rischio idrogeologico di un’area per determinare il premio assicurativo di un cliente.  
Story:  
Giovanni utilizza GeoControl per raccogliere dati su frane e movimenti del suolo in un’area dove un cliente vuole assicurare una casa. I dati storici mostrano un alto rischio, quindi adegua il costo della polizza di conseguenza.

**Persona 5 (Restauratrice)**:  
Laura, 53 anni, restauratrice di edifici storici. Ha bisogno di monitorare stabilità di un palazzo antico per evitare danni strutturali.
Story:  
Laura, durante la fase di restauro, tramite GeoControl, riceve una notifica su un leggero movimento della struttura quindi decide di agire tempestivamente.  

**Persona 6 (Funzionario della comunità montana)**:  
Alberto, 48 anni, funzionario tecnico dell’Unione delle Comunità Montane del Piemonte.
È responsabile del coordinamento delle attività di monitoraggio idrogeologico, con l’obiettivo di prevenire dissesti e gestire gli allarmi ambientali in tempo reale.  
Story:  
Alberto utilizza GeoControl per avere una visione centralizzata dello stato idrogeologico. Un giorno, grazie a un alert automatico del sistema, viene segnalata un’anomalia nei valori rilevati da più sensori in un’area montana. Dopo aver verificato l’andamento dei dati storici, contatta i tecnici comunali per attivare un piano di emergenza preventivo.


# Functional and non functional requirements

## Functional Requirements

|  ID   | Description |
| :---: | :---------: |
|**FR1** |  **Gestione accesso utenti e autenticazione**                                              |  
|  FR1.1  |  Login degli utenti e generazione di un token di accesso       |  
|  FR1.2  |  Gestione degli account utente       |
|  FR1.2.1  |   Creazione di un nuovo utente          |  
|  FR1.2.2  |   Recupero dati di un utente  specifico        |  
|  FR1.2.3  |   Eliminazione di un utente          |   
|**FR2** |  **Gestione reti monitoraggio**                                              |  
| FR2.1 |  Creazione di una nuova rete di monitoraggio           |   
| FR2.2 |   Recupero elenco delle reti di monitoraggio       |  
| FR2.3 |   Recupero dati di una rete specifica        |   
| FR2.4 |   Modifica delle informazioni di una rete di monitoraggio        |   
| FR2.5 |   Eliminazione di una rete di monitoraggio          |    
|**FR3** |  **Gestione gateway**                                              |  
| FR3.1 |     Creazione di un nuovo gateway in una rete di monitoraggio        |  
| FR3.2 |     Recupero di tutti i gateway appartenenti a una rete        |  
| FR3.3 |     Recupero dati di un gateway specifico       | 
| FR3.4 |  Modifica delle informazioni di un gateway           |  
| FR3.5 |    Eliminazione di un gateway         |  
|**FR4** |  **Gestione sensori**                                              |  
| FR4.1 |     Creazione di un nuovo sensore associato ad un gateway        |  
| FR4.2 |     Recupero di tutti i sensori associati ad un gateway        |  
| FR4.3 |     Recupero dati di un sensore specifico       | 
| FR4.4 |  Modifica delle informazioni di un sensore           |  
| FR4.5 |    Eliminazione di un sensore         |  
|**FR5** |  **Gestione misurazioni**                                              |  
| FR5.1 |     Inserimento di nuove misurazioni per un sensore        |  
| FR5.2 |     Recupero di tutte le misurazioni per una rete di monitoraggio        |  
| FR5.3 |     Recupero di tutte le misurazioni per un sensore specifico       |  
| FR5.4 |     Recupero delle misurazioni anomale per una rete        |  
| FR5.5 |     Recupero delle misurazioni anomale per un sensore specifico       |
|**FR6** |  **Calcolo dei Valori Statistici**                                              |  
| FR6.1 |      Calcolare la media delle misurazioni in un intervallo di tempo       |  
| FR6.2 |     Calcolare la varianza delle misurazioni  in un intervallo di tempo     |  
| FR6.3 |     Calcolare le soglie superiore e inferiore in un intervallo di tempo     |  
|**FR7** |  **Conversione e Memorizzazione dei Timestamp in UTC**                                              |  
| FR7.1 |      Convertire i timestamp dei sensori dal fuso orario locale a UTC        |  
| FR7.2 |     Memorizzare i timestamp convertiti in formato ISO 8601       |  
| FR7.3 |     Restituire tutti i timestamp delle misurazioni in UTC     |  
|**FR8** |  **Implementazione del Controllo di Accesso Basato sui Ruoli**                                              |  
| FR8.1 |       Definire i ruoli utente: Admin, Operatore, Visualizzatore        |  
| FR8.2 |     Limitare l'accesso agli endpoint in base ai ruoli utente      |  
| FR8.3 |     Consentire operazioni in sola lettura per il ruolo Visualizzatore     |  
|**FR9** |  **Identificazione e Segnalazione delle Misurazioni Anomale (Outlier)**    |  
| FR9.1 |       Segnalare le misurazioni che superano la soglia superiore        |  
| FR9.2 |     Segnalare le misurazioni al di sotto della soglia inferiore     |  
## Non Functional Requirements



|   ID    | Type (efficiency, reliability, ..) | Description | Refers to |
| :-----: | :--------------------------------: | :---------: | :-------: |
| NFR1   | Reliability      | Il sistema deve garantire un’elevata affidabilità: **non più di 6 misurazioni perse all’anno per ciascun sensore**.    | FR5, FR6, FR9 |
| NFR2   | Security         | L’accesso deve essere regolato tramite **autenticazione basata su token (JWT)** e **controllo accessi per ruolo**.     | FR1, FR8                     |
| NFR3   | Efficiency       | Le API devono rispondere entro **500ms** nel 95% delle richieste.                                                       | Tutti                          |
| NFR4   | Domain   | I **timestamp** devono essere convertiti in **UTC in formato ISO 8601** per una corretta rappresentazione temporale.    | FR7            |
| NFR5   | Reliability      | Il sistema deve essere disponibile almeno il **99,5% del tempo** per garantire continuità nel monitoraggio.             | Tutti                          |
| NFR6   | Functionality    | Il sistema deve avere una **struttura modulare**, supportando monitoraggi in ambienti eterogenei (edifici, natura, ecc.).| FR2, FR3, FR4                  |
| NFR7  | Portability      | Il sistema deve poter essere **installato in contesti diversi** senza necessità di modifiche strutturali.               | Tutti                          |
| NFR8  | Efficiency       | Il sistema deve **scalare** per supportare un numero crescente di reti, gateway e sensori senza cali prestazionali.     | FR2, FR3, FR4, FR5|
| NFR9  | Reliability      | In caso di errore hardware, il sistema deve garantire **tolleranza ai guasti** per continuare a operare parzialmente.   | FR3, FR4, FR5|

# Use case diagram and use cases

## Use case diagram


![UCDiagram](./Immagini/UCDiagram4.drawio.png)



### Caso d'uso 1, UC1: Autenticazione Utente (Amministratore)

| Attori Coinvolti | Amministratore |
| :--------------: | :------------- |
|   Precondizione  | L'amministratore possiede credenziali |
| Post condizione  | L'amministratore è autenticato e riceve un token valido |
| Scenario Nominale| L'amministratore inserisce username e password, il sistema convalida le credenziali e rilascia un token di accesso |
|     Varianti     | Nessuna |
|    Eccezioni     | Credenziali non valide; Token non valido o scaduto; Permessi insufficienti |

#### Scenario 1.1: Login Amministratore Riuscito

| Scenario 1.1   | Login Amministratore Riuscito |
| :------------: | :---------------------------- |
| Precondizione  | L'amministratore possiede credenziali valide |
| Post condizione| L'amministratore è autenticato con un token valido |
|     Passo#     | Descrizione |
|       1        | L'amministratore inserisce username e password |
|       2        | Il sistema convalida le credenziali |
|       3        | Il sistema genera un token di accesso JWT |
|       4        | Il sistema restituisce il token all'amministratore e risponde con codice 200|
|       5        | L'amministratore riceve il token per le richieste future |

#### Scenario 1.2: Login Amministratore Fallito

| Scenario 1.2   | Login Amministratore Fallito |
| :------------: | :--------------------------- |
| Precondizione  | - |
| Post condizione| L'amministratore non è autenticato |
|     Passo#     | Descrizione |
|       1        | L'amministratore inserisce username e/o password errati |
|       2        | Il sistema verifica le credenziali |
|       3        | Il sistema rileva che le credenziali non sono valide |
|       4        | Il sistema risponde con errore 401 Invalid password |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |

#### Scenario 1.3: Errore Token Non Valido o Scaduto

| Scenario 1.3   | Errore Token Non Valido o Scaduto |
| :------------: | :------------------------------- |
| Precondizione  | L'utente ha tentato di utilizzare un token non valido o scaduto |
| Post condizione| Accesso negato, richiesta di riautenticazione |
|     Passo#     | Descrizione |
|       1        | L'utente tenta di accedere a una risorsa protetta con un token non valido o scaduto |
|       2        | Il sistema verifica la validità del token |
|       3        | Il sistema rileva che il token è invalido o scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | L'utente viene reindirizzato alla pagina di login |

### Caso d'uso 2, UC2: Autenticazione Utente (Operatore)

| Attori Coinvolti | Operatore |
| :--------------: | :-------- |
|   Precondizione  | L'operatore possiede credenziali |
| Post condizione  | L'operatore è autenticato e riceve un token valido |
| Scenario Nominale| L'operatore inserisce username e password, il sistema convalida le credenziali e rilascia un token di accesso |
|     Varianti     | Nessuna |
|    Eccezioni     | Credenziali non valide; Token non valido o scaduto; Permessi insufficienti |

#### Scenario 2.1: Login Operatore Riuscito

| Scenario 2.1   | Login Operatore Riuscito |
| :------------: | :----------------------- |
| Precondizione  | L'operatore possiede credenziali valide |
| Post condizione| L'operatore è autenticato con un token valido |
|     Passo#     | Descrizione |
|       1        | L'operatore inserisce username e password |
|       2        | Il sistema convalida le credenziali |
|       3        | Il sistema genera un token di accesso JWT |
|       4        | Il sistema restituisce il token all'operatore e ripsponde con il codice 200|
|       5        | L'operatore riceve il token per le richieste future |

#### Scenario 2.2: Login Operatore Fallito

| Scenario 2.2   | Login Operatore Fallito |
| :------------: | :---------------------- |
| Precondizione  | - |
| Post condizione| L'operatore non è autenticato |
|     Passo#     | Descrizione |
|       1        | L'operatore inserisce username e/o password errati |
|       2        | Il sistema verifica le credenziali |
|       3        | Il sistema rileva che le credenziali non sono valide |
|       4        | Il sistema risponde con errore 401 Invalid password |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |

#### Scenario 2.3: Errore Token Non Valido o Scaduto

| Scenario 2.3   | Errore Token Non Valido o Scaduto |
| :------------: | :------------------------------- |
| Precondizione  | L'operatore ha tentato di utilizzare un token non valido o scaduto |
| Post condizione| Accesso negato, richiesta di riautenticazione |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di accedere a una risorsa protetta con un token non valido o scaduto |
|       2        | Il sistema verifica la validità del token |
|       3        | Il sistema rileva che il token è invalido o scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | L'operatore viene reindirizzato alla pagina di login |

#### Scenario 2.4: Errore Permessi Insufficienti

| Scenario 2.4   | Errore Permessi Insufficienti |
| :------------: | :---------------------------- |
| Precondizione  | L'operatore è autenticato ma tenta di accedere a funzionalità riservate all'amministratore |
| Post condizione| Accesso negato all'operazione richiesta |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di accedere a una funzionalità riservata agli amministratori |
|       2        | Il sistema verifica i permessi dell'operatore basati sul ruolo |
|       3        | Il sistema rileva che l'operatore non ha privilegi sufficienti |
|       4        | Il sistema risponde con un errore 403 Forbidden |
|       5        | Il sistema mostra il messaggio: "Forbidden: Insufficient rights" |

### Caso d'uso 3, UC3: Autenticazione Utente (Visualizzatore)

| Attori Coinvolti | Visualizzatore |
| :--------------: | :------------- |
|   Precondizione  | Il visualizzatore possiede credenziali |
| Post condizione  | Il visualizzatore è autenticato e riceve un token valido |
| Scenario Nominale| Il visualizzatore inserisce username e password, il sistema convalida le credenziali e rilascia un token di accesso |
|     Varianti     | Nessuna |
|    Eccezioni     | Credenziali non valide; Token non valido o scaduto; Permessi insufficienti |

#### Scenario 3.1: Login Visualizzatore Riuscito

| Scenario 3.1   | Login Visualizzatore Riuscito |
| :------------: | :---------------------------- |
| Precondizione  | Il visualizzatore possiede credenziali valide |
| Post condizione| Il visualizzatore è autenticato con un token valido |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore inserisce username e password |
|       2        | Il sistema convalida le credenziali |
|       3        | Il sistema genera un token di accesso JWT |
|       4        | Il sistema restituisce il token al visualizzatore e ritorna il codice 200 |
|       5        | Il visualizzatore riceve il token per le richieste future |

#### Scenario 3.2: Login Visualizzatore Fallito

| Scenario 3.2   | Login Visualizzatore Fallito |
| :------------: | :--------------------------- |
| Precondizione  | - |
| Post condizione| Il visualizzatore non è autenticato |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore inserisce username e/o password errati |
|       2        | Il sistema verifica le credenziali |
|       3        | Il sistema rileva che le credenziali non sono valide |
|       4        | Il sistema risponde con errore 401 Invalid password |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |

#### Scenario 3.3: Errore Token Non Valido o Scaduto

| Scenario 3.3   | Errore Token Non Valido o Scaduto |
| :------------: | :------------------------------- |
| Precondizione  | Il visualizzatore ha tentato di utilizzare un token non valido o scaduto |
| Post condizione| Accesso negato, richiesta di riautenticazione |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di accedere a una risorsa protetta con un token non valido o scaduto |
|       2        | Il sistema verifica la validità del token |
|       3        | Il sistema rileva che il token è invalido o scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | Il visualizzatore viene reindirizzato alla pagina di login |

#### Scenario 3.4: Errore Permessi Insufficienti

| Scenario 3.4   | Errore Permessi Insufficienti |
| :------------: | :---------------------------- |
| Precondizione  | Il visualizzatore è autenticato ma tenta di modificare dati (accesso in sola lettura) |
| Post condizione| Accesso negato all'operazione richiesta |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di modificare dati (operazione non consentita al suo ruolo) |
|       2        | Il sistema verifica i permessi del visualizzatore basati sul ruolo |
|       3        | Il sistema rileva che il visualizzatore non ha privilegi sufficienti (sola lettura) |
|       4        | Il sistema risponde con un errore 403 Forbidden |
|       5        | Il sistema mostra il messaggio: "Forbidden: Insufficient rights" |

### Caso d'uso 4, UC4: Gestione Utenti

| Attori Coinvolti | Amministratore |
| :--------------: | :------------- |
|   Precondizione  | L'amministratore è autenticato |
| Post condizione  | Account utente creato, aggiornato o eliminato |
| Scenario Nominale| L'amministratore crea un nuovo account utente con username, password e ruolo specifico |
|     Varianti     | L'amministratore modifica informazioni utente; L'amministratore elimina account utente |
|    Eccezioni     | Username già esistente; Tentativo di eliminare il proprio account; Permessi insufficienti |

#### Scenario 4.1: Creazione Nuovo Utente

| Scenario 4.1   | Creazione Nuovo Utente |
| :------------: | :--------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| Nuovo utente creato nel sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona l'opzione "Crea Utente" |
|       2        | L'amministratore inserisce username, password e seleziona il ruolo (Admin, Operatore, Visualizzatore) |
|       3        | Il sistema verifica l'unicità dell'username |
|       4        | Il sistema crea il nuovo utente |
|       5        | Il sistema risponde con stato 201 User created |
|       6        | Il sistema conferma la creazione avvenuta con successo |

#### Scenario 4.2: Modifica Utente

| Scenario 4.2   | Modifica Utente |
| :------------: | :-------------- |
| Precondizione  | L'amministratore è autenticato; L'utente da modificare esiste |
| Post condizione| Informazioni dell'utente aggiornate |
|     Passo#     | Descrizione |
|       1        | L'amministratore cerca e seleziona l'utente da modificare |
|       2        | L'amministratore seleziona l'opzione "Modifica Utente" |
|       3        | L'amministratore modifica i dati dell'utente (password e/o ruolo) |
|       4        | Il sistema verifica la validità delle modifiche |
|       5        | Il sistema aggiorna le informazioni dell'utente |
|       6        | Il sistema risponde con stato 201  |
|       7        | Il sistema conferma la modifica avvenuta con successo |

#### Scenario 4.3: Eliminazione Utente

| Scenario 4.3   | Eliminazione Utente |
| :------------: | :------------------ |
| Precondizione  | L'amministratore è autenticato; L'utente da eliminare esiste e non è l'amministratore stesso |
| Post condizione| Utente eliminato dal sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore cerca e seleziona l'utente da eliminare |
|       2        | L'amministratore seleziona l'opzione "Elimina Utente" |
|       3        | Il sistema chiede conferma dell'eliminazione |
|       4        | L'amministratore conferma l'eliminazione |
|       5        | Il sistema verifica che l'utente da eliminare non sia l'amministratore stesso |
|       6        | Il sistema elimina l'utente |
|       7        | Il sistema risponde con stato 204 User deleted |
|       8        | Il sistema conferma l'eliminazione avvenuta con successo |

#### Scenario 4.4: Tentativo Eliminazione Proprio Account

| Scenario 4.4   | Tentativo Eliminazione Proprio Account |
| :------------: | :------------------------------------ |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| L'operazione di eliminazione è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il proprio account |
|       2        | L'amministratore seleziona l'opzione "Elimina Utente" |
|       3        | Il sistema verifica che l'utente da eliminare è l'amministratore stesso |
|       4        | Il sistema rifiuta l'operazione |
|       5        | Il sistema risponde con errore 403 Forbidden |
|       6        | Il sistema mostra il messaggio di errore: "Forbidden: Cannot delete your own account" |

#### Scenario 4.5: Errore Username Già Utilizzato

| Scenario 4.5   | Errore Username Già Utilizzato |
| :------------: | :---------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| L'operazione di creazione utente è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona l'opzione "Crea Utente" |
|       2        | L'amministratore inserisce un username già esistente nel sistema |
|       3        | Il sistema verifica che lo username è già utilizzato da un altro utente |
|       4        | Il sistema risponde con errore 409 Conflict |
|       5        | Il sistema mostra il messaggio: "Entity with code xxxxx already exists" |
|       6        | Il sistema richiede l'inserimento di un username diverso |

### Caso d'uso 5, UC5: Gestione Rete (Amministratore)

| Attori Coinvolti | Amministratore |
| :--------------: | :------------- |
|   Precondizione  | L'amministratore è autenticato |
| Post condizione  | Rete creata, aggiornata o eliminata |
| Scenario Nominale| L'amministratore crea una nuova rete con codice univoco, aggiunge descrizione e metadati |
|     Varianti     | L'amministratore aggiorna informazioni di rete esistente; L'amministratore elimina rete se non ha gateway associati |
|    Eccezioni     | Codice rete già esistente; Impossibile eliminare rete con gateway associati; Permessi insufficienti |

#### Scenario 5.1: Creazione Nuova Rete

| Scenario 5.1   | Creazione Nuova Rete |
| :------------: | :------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| Nuova rete creata nel sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona l'opzione "Crea Rete" |
|       2        | L'amministratore inserisce codice univoco e descrizione della rete |
|       3        | Il sistema verifica l'unicità del codice rete |
|       4        | Il sistema crea la nuova rete |
|       5        | Il sistema risponde con stato 201 Created |
|       6        | Il sistema conferma la creazione avvenuta con successo |

#### Scenario 5.2: Modifica Rete

| Scenario 5.2   | Modifica Rete |
| :------------: | :------------ |
| Precondizione  | L'amministratore è autenticato; La rete esiste |
| Post condizione| Informazioni della rete aggiornate |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona la rete da modificare |
|       2        | L'amministratore seleziona l'opzione "Modifica Rete" |
|       3        | L'amministratore modifica la descrizione o i metadati della rete |
|       4        | Il sistema verifica la validità delle modifiche |
|       5        | Il sistema aggiorna le informazioni della rete |
|       6        | Il sistema risponde con stato 204 Network updated |
|       7        | Il sistema conferma la modifica avvenuta con successo |

#### Scenario 5.3: Eliminazione Rete

| Scenario 5.3   | Eliminazione Rete |
| :------------: | :---------------- |
| Precondizione  | L'amministratore è autenticato; La rete esiste e non ha gateway associati |
| Post condizione| Rete eliminata dal sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona la rete da eliminare |
|       2        | L'amministratore seleziona l'opzione "Elimina Rete" |
|       3        | Il sistema verifica che la rete non abbia gateway associati |
|       4        | Il sistema chiede conferma dell'eliminazione |
|       5        | L'amministratore conferma l'eliminazione |
|       6        | Il sistema elimina la rete |
|       7        | Il sistema risponde con stato 204 Network updated |
|       8        | Il sistema conferma l'eliminazione avvenuta con successo |

#### Scenario 5.4: Tentativo Eliminazione Rete con Gateway

| Scenario 5.4   | Tentativo Eliminazione Rete con Gateway |
| :------------: | :-------------------------------------- |
| Precondizione  | L'amministratore è autenticato; La rete esiste e ha gateway associati |
| Post condizione| L'operazione di eliminazione è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona la rete da eliminare |
|       2        | L'amministratore seleziona l'opzione "Elimina Rete" |
|       3        | Il sistema verifica che la rete ha gateway associati |
|       4        | Il sistema rifiuta l'operazione |
|       5        | Il sistema risponde con errore 400 Bad Request |
|       6        | Il sistema mostra il messaggio: "Cannot delete network with associated gateways" |

#### Scenario 5.5: Errore Codice Rete Già Esistente

| Scenario 5.5   | Errore Codice Rete Già Esistente |
| :------------: | :------------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| L'operazione di creazione rete è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona l'opzione "Crea Rete" |
|       2        | L'amministratore inserisce codice e descrizione della rete |
|       3        | Il sistema verifica che il codice è già in uso da un'altra rete |
|       4        | Il sistema risponde con un errore 409 Conflict |
|       5        | Il sistema mostra il messaggio: "Entity with code xxxxx already exists" |
|       6        | Il sistema richiede l'inserimento di un codice diverso |

### Caso d'uso 6, UC6: Gestione Rete (Operatore)

| Attori Coinvolti | Operatore |
| :--------------: | :-------- |
|   Precondizione  | L'operatore è autenticato |
| Post condizione  | Rete creata, aggiornata o eliminata |
| Scenario Nominale| L'operatore crea una nuova rete con codice univoco, aggiunge descrizione e metadati |
|     Varianti     | L'operatore aggiorna informazioni di rete esistente; L'operatore elimina rete se non ha gateway associati |
|    Eccezioni     | Codice rete già esistente; Impossibile eliminare rete con gateway associati; Permessi insufficienti |

#### Scenario 6.1: Creazione Nuova Rete

| Scenario 6.1   | Creazione Nuova Rete |
| :------------: | :------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| Nuova rete creata nel sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona l'opzione "Crea Rete" |
|       2        | L'operatore inserisce codice univoco e descrizione della rete |
|       3        | Il sistema verifica l'unicità del codice rete |
|       4        | Il sistema crea la nuova rete |
|       5        | Il sistema risponde con stato 201 Network Created |
|       6        | Il sistema conferma la creazione avvenuta con successo |

#### Scenario 6.2: Modifica Rete

| Scenario 6.2   | Modifica Rete |
| :------------: | :------------ |
| Precondizione  | L'operatore è autenticato; La rete esiste |
| Post condizione| Informazioni della rete aggiornate |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona la rete da modificare |
|       2        | L'operatore seleziona l'opzione "Modifica Rete" |
|       3        | L'operatore modifica la descrizione o i metadati della rete |
|       4        | Il sistema verifica la validità delle modifiche |
|       5        | Il sistema aggiorna le informazioni della rete |
|       6        | Il sistema risponde con stato 204 Network updated |
|       7        | Il sistema conferma la modifica avvenuta con successo |

#### Scenario 6.3: Eliminazione Rete

| Scenario 6.3   | Eliminazione Rete |
| :------------: | :---------------- |
| Precondizione  | L'operatore è autenticato; La rete esiste e non ha gateway associati |
| Post condizione| Rete eliminata dal sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona la rete da eliminare |
|       2        | L'operatore seleziona l'opzione "Elimina Rete" |
|       3        | Il sistema verifica che la rete non abbia gateway associati |
|       4        | Il sistema chiede conferma dell'eliminazione |
|       5        | L'operatore conferma l'eliminazione |
|       6        | Il sistema elimina la rete |
|       7        | Il sistema risponde con stato 204 Network updated |
|       8        | Il sistema conferma l'eliminazione avvenuta con successo |

#### Scenario 6.4: Tentativo Eliminazione Rete con Gateway

| Scenario 6.4   | Tentativo Eliminazione Rete con Gateway |
| :------------: | :-------------------------------------- |
| Precondizione  | L'operatore è autenticato; La rete esiste e ha gateway associati |
| Post condizione| L'operazione di eliminazione è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona la rete da eliminare |
|       2        | L'operatore seleziona l'opzione "Elimina Rete" |
|       3        | Il sistema verifica che la rete ha gateway associati |
|       4        | Il sistema rifiuta l'operazione |
|       5        | Il sistema risponde con errore 400 Bad Request |
|       6        | Il sistema mostra il messaggio: "Cannot delete network with associated gateways" |

#### Scenario 6.5: Errore Codice Rete Già Esistente

| Scenario 6.5   | Errore Codice Rete Già Esistente |
| :------------: | :------------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| L'operazione di creazione rete è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona l'opzione "Crea Rete" |
|       2        | L'operatore inserisce codice e descrizione della rete |
|       3        | Il sistema verifica che il codice è già in uso da un'altra rete |
|       4        | Il sistema risponde con un errore 409 Conflict |
|       5        | Il sistema mostra il messaggio: "Entity with code xxxxx already exists" |
|       6        | Il sistema richiede l'inserimento di un codice diverso |

### Caso d'uso 7, UC7: Gestione Gateway (Amministratore)

| Attori Coinvolti | Amministratore |
| :--------------: | :------------- |
|   Precondizione  | L'amministratore è autenticato; La rete esiste |
| Post condizione  | Gateway registrato, aggiornato o rimosso dal sistema |
| Scenario Nominale| L'amministratore registra un nuovo gateway con indirizzo MAC e lo assegna a una rete |
|     Varianti     | L'amministratore aggiorna informazioni del gateway; L'amministratore rimuove gateway se non ha sensori associati |
|    Eccezioni     | Indirizzo MAC gateway già esistente; Impossibile rimuovere gateway con sensori associati; Rete inesistente |

#### Scenario 7.1: Registrazione Nuovo Gateway

| Scenario 7.1   | Registrazione Nuovo Gateway |
| :------------: | :-------------------------- |
| Precondizione  | L'amministratore è autenticato; La rete esiste |
| Post condizione| Nuovo gateway registrato nel sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona la rete a cui associare il gateway |
|       2        | L'amministratore seleziona l'opzione "Aggiungi Gateway" |
|       3        | L'amministratore inserisce l'indirizzo MAC e altre informazioni del gateway |
|       4        | Il sistema verifica l'unicità dell'indirizzo MAC |
|       5        | Il sistema verifica l'esistenza della rete |
|       6        | Il sistema registra il nuovo gateway |
|       7        | Il sistema risponde con stato 201 Created |
|       8        | Il sistema conferma la registrazione avvenuta con successo |

#### Scenario 7.2: Modifica Gateway

| Scenario 7.2   | Modifica Gateway |
| :------------: | :--------------- |
| Precondizione  | L'amministratore è autenticato; Il gateway esiste |
| Post condizione| Informazioni del gateway aggiornate |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il gateway da modificare |
|       2        | L'amministratore seleziona l'opzione "Modifica Gateway" |
|       3        | L'amministratore modifica le informazioni del gateway |
|       4        | Il sistema verifica la validità delle modifiche |
|       5        | Il sistema aggiorna le informazioni del gateway |
|       6        | Il sistema risponde con stato 204 Network updated |
|       7        | Il sistema conferma la modifica avvenuta con successo |

#### Scenario 7.3: Eliminazione Gateway

| Scenario 7.3   | Eliminazione Gateway |
| :------------: | :------------------- |
| Precondizione  | L'amministratore è autenticato; Il gateway esiste e non ha sensori associati |
| Post condizione| Gateway eliminato dal sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il gateway da eliminare |
|       2        | L'amministratore seleziona l'opzione "Elimina Gateway" |
|       3        | Il sistema verifica che il gateway non abbia sensori associati |
|       4        | Il sistema chiede conferma dell'eliminazione |
|       5        | L'amministratore conferma l'eliminazione |
|       6        | Il sistema elimina il gateway |
|       7        | Il sistema risponde con stato 204 Network updated |
|       8        | Il sistema conferma l'eliminazione avvenuta con successo |

#### Scenario 7.4: Errore MAC Address Gateway Già Esistente

| Scenario 7.4   | Errore MAC Address Gateway Già Esistente |
| :------------: | :-------------------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| L'operazione di creazione gateway è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona l'opzione "Aggiungi Gateway" |
|       2        | L'amministratore inserisce un MAC address già utilizzato da un altro gateway |
|       3        | Il sistema verifica che il MAC address è già in uso |
|       4        | Il sistema risponde con un errore 409 Conflict |
|       5        | Il sistema mostra il messaggio: "Entity with code xxxxx already exists" |
|       6        | Il sistema richiede l'inserimento di un MAC address diverso |

#### Scenario 7.5: Errore Gateway Collegato a Rete Inesistente

| Scenario 7.5   | Errore Gateway Collegato a Rete Inesistente |
| :------------: | :----------------------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| L'operazione di creazione gateway è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona una rete inesistente |
|       2        | L'amministratore tenta di aggiungere un gateway alla rete inesistente |
|       3        | Il sistema verifica che la rete richiesta non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |

### Caso d'uso 8, UC8: Gestione Gateway (Operatore)

| Attori Coinvolti | Operatore |
| :--------------: | :-------- |
|   Precondizione  | L'operatore è autenticato; La rete esiste |
| Post condizione  | Gateway registrato, aggiornato o rimosso dal sistema |
| Scenario Nominale| L'operatore registra un nuovo gateway con indirizzo MAC e lo assegna a una rete |
|     Varianti     | L'operatore aggiorna informazioni del gateway; L'operatore rimuove gateway se non ha sensori associati |
|    Eccezioni     | Indirizzo MAC gateway già esistente; Impossibile rimuovere gateway con sensori associati; Rete inesistente |

#### Scenario 8.1: Registrazione Nuovo Gateway

| Scenario 8.1   | Registrazione Nuovo Gateway |
| :------------: | :-------------------------- |
| Precondizione  | L'operatore è autenticato; La rete esiste |
| Post condizione| Nuovo gateway registrato nel sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona la rete a cui associare il gateway |
|       2        | L'operatore seleziona l'opzione "Aggiungi Gateway" |
|       3        | L'operatore inserisce l'indirizzo MAC e altre informazioni del gateway |
|       4        | Il sistema verifica l'unicità dell'indirizzo MAC |
|       5        | Il sistema verifica l'esistenza della rete |
|       6        | Il sistema registra il nuovo gateway |
|       7        | Il sistema risponde con stato 201 Gateway Created |
|       8        | Il sistema conferma la registrazione avvenuta con successo |

#### Scenario 8.2: Modifica Gateway

| Scenario 8.2   | Modifica Gateway |
| :------------: | :--------------- |
| Precondizione  | L'operatore è autenticato; Il gateway esiste |
| Post condizione| Informazioni del gateway aggiornate |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il gateway da modificare |
|       2        | L'operatore seleziona l'opzione "Modifica Gateway" |
|       3        | L'operatore modifica le informazioni del gateway |
|       4        | Il sistema verifica la validità delle modifiche |
|       5        | Il sistema aggiorna le informazioni del gateway |
|       6        | Il sistema risponde con stato 204 Network updated |
|       7        | Il sistema conferma la modifica avvenuta con successo |

#### Scenario 8.3: Eliminazione Gateway

| Scenario 8.3   | Eliminazione Gateway |
| :------------: | :------------------- |
| Precondizione  | L'operatore è autenticato; Il gateway esiste e non ha sensori associati |
| Post condizione| Gateway eliminato dal sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il gateway da eliminare |
|       2        | L'operatore seleziona l'opzione "Elimina Gateway" |
|       3        | Il sistema verifica che il gateway non abbia sensori associati |
|       4        | Il sistema chiede conferma dell'eliminazione |
|       5        | L'operatore conferma l'eliminazione |
|       6        | Il sistema elimina il gateway |
|       7        | Il sistema risponde con stato 204 Gateway deleted |
|       8        | Il sistema conferma l'eliminazione avvenuta con successo |

#### Scenario 8.4: Errore MAC Address Gateway Già Esistente

| Scenario 8.4   | Errore MAC Address Gateway Già Esistente |
| :------------: | :-------------------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| L'operazione di creazione gateway è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona l'opzione "Aggiungi Gateway" |
|       2        | L'operatore inserisce un MAC address già utilizzato da un altro gateway |
|       3        | Il sistema verifica che il MAC address è già in uso |
|       4        | Il sistema risponde con un errore 409 Conflict |
|       5        | Il sistema mostra il messaggio: "Entity with code xxxxx already exists" |
|       6        | Il sistema richiede l'inserimento di un MAC address diverso |

#### Scenario 8.5: Errore Gateway Collegato a Rete Inesistente

| Scenario 8.5   | Errore Gateway Collegato a Rete Inesistente |
| :------------: | :----------------------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| L'operazione di creazione gateway è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona una rete inesistente |
|       2        | L'operatore tenta di aggiungere un gateway alla rete inesistente |
|       3        | Il sistema verifica che la rete richiesta non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |

### Caso d'uso 9, UC9: Gestione Sensori (Amministratore)

| Attori Coinvolti | Amministratore |
| :--------------: | :------------- |
|   Precondizione  | L'amministratore è autenticato; Il gateway esiste |
| Post condizione  | Sensore registrato, aggiornato o rimosso dal sistema |
| Scenario Nominale| L'amministratore registra un nuovo sensore con indirizzo MAC e lo assegna a un gateway |
|     Varianti     | L'amministratore aggiorna informazioni del sensore; L'amministratore rimuove sensore |
|    Eccezioni     | Indirizzo MAC sensore già esistente; Gateway inesistente |

#### Scenario 9.1: Registrazione Nuovo Sensore

| Scenario 9.1   | Registrazione Nuovo Sensore |
| :------------: | :-------------------------- |
| Precondizione  | L'amministratore è autenticato; Il gateway esiste |
| Post condizione| Nuovo sensore registrato nel sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il gateway a cui associare il sensore |
|       2        | L'amministratore seleziona l'opzione "Aggiungi Sensore" |
|       3        | L'amministratore inserisce l'indirizzo MAC e il tipo di sensore (temperatura, inclinazione, ecc.) |
|       4        | Il sistema verifica l'unicità dell'indirizzo MAC |
|       5        | Il sistema verifica l'esistenza del gateway |
|       6        | Il sistema registra il nuovo sensore |
|       7        | Il sistema risponde con stato 201 Created |
|       8        | Il sistema conferma la registrazione avvenuta con successo |

#### Scenario 9.2: Modifica Sensore

| Scenario 9.2   | Modifica Sensore |
| :------------: | :--------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore esiste |
| Post condizione| Informazioni del sensore aggiornate |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore da modificare |
|       2        | L'amministratore seleziona l'opzione "Modifica Sensore" |
|       3        | L'amministratore modifica le informazioni del sensore (tipo, descrizione, ecc.) |
|       4        | Il sistema verifica la validità delle modifiche |
|       5        | Il sistema aggiorna le informazioni del sensore |
|       6        | Il sistema risponde con stato 204 Sensor updated |
|       7        | Il sistema conferma la modifica avvenuta con successo |

#### Scenario 9.3: Eliminazione Sensore

| Scenario 9.3   | Eliminazione Sensore |
| :------------: | :------------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore esiste |
| Post condizione| Sensore eliminato dal sistema |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore da eliminare |
|       2        | L'amministratore seleziona l'opzione "Elimina Sensore" |
|       3        | Il sistema chiede conferma dell'eliminazione |
|       4        | L'amministratore conferma l'eliminazione |
|       5        | Il sistema elimina il sensore e le sue misurazioni associate |
|       6        | Il sistema risponde con stato 204 Sensor deleted |
|       7        | Il sistema conferma l'eliminazione avvenuta con successo |

#### Scenario 9.4: Errore MAC Address Sensore Già Esistente

| Scenario 9.4   | Errore MAC Address Sensore Già Esistente |
| :------------: | :-------------------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| L'operazione di creazione sensore è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona l'opzione "Aggiungi Sensore" |
|       2        | L'amministratore inserisce un MAC address già utilizzato da un altro sensore |
|       3        | Il sistema verifica che il MAC address è già in uso |
|       4        | Il sistema risponde con un errore 409 Conflict |
|       5        | Il sistema mostra il messaggio: "Entity with code xxxxx already exists" |
|       6        | Il sistema richiede l'inserimento di un MAC address diverso |

#### Scenario 9.5: Errore Sensore Collegato a Gateway Inesistente

| Scenario 9.5   | Errore Sensore Collegato a Gateway Inesistente |
| :------------: | :------------------------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| L'operazione di creazione sensore è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore tenta di aggiungere un sensore a un gateway inesistente |
|       2        | Il sistema verifica che il gateway richiesto non esiste |
|       3        | Il sistema risponde con un errore 404 Not Found |
|       4        | Il sistema mostra il messaggio: "Entity not found" |

### Caso d'uso 10, UC10: Gestione Sensori (Operatore)

| Attori Coinvolti | Operatore |
| :--------------: | :-------- |
|   Precondizione  | L'operatore è autenticato; Il gateway esiste |
| Post condizione  | Sensore registrato, aggiornato o rimosso dal sistema |
| Scenario Nominale| L'operatore registra un nuovo sensore con indirizzo MAC e lo assegna a un gateway |
|     Varianti     | L'operatore aggiorna informazioni del sensore; L'operatore rimuove sensore |
|    Eccezioni     | Indirizzo MAC sensore già esistente; Gateway inesistente |

#### Scenario 10.1: Registrazione Nuovo Sensore

| Scenario 10.1  | Registrazione Nuovo Sensore |
| :------------: | :-------------------------- |
| Precondizione  | L'operatore è autenticato; Il gateway esiste |
| Post condizione| Nuovo sensore registrato nel sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il gateway a cui associare il sensore |
|       2        | L'operatore seleziona l'opzione "Aggiungi Sensore" |
|       3        | L'operatore inserisce l'indirizzo MAC e il tipo di sensore (temperatura, inclinazione, ecc.) |
|       4        | Il sistema verifica l'unicità dell'indirizzo MAC |
|       5        | Il sistema verifica l'esistenza del gateway |
|       6        | Il sistema registra il nuovo sensore |
|       7        | Il sistema risponde con stato 201 Created |
|       8        | Il sistema conferma la registrazione avvenuta con successo |

#### Scenario 10.2: Modifica Sensore

| Scenario 10.2  | Modifica Sensore |
| :------------: | :--------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste |
| Post condizione| Informazioni del sensore aggiornate |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore da modificare |
|       2        | L'operatore seleziona l'opzione "Modifica Sensore" |
|       3        | L'operatore modifica le informazioni del sensore (tipo, descrizione, ecc.) |
|       4        | Il sistema verifica la validità delle modifiche |
|       5        | Il sistema aggiorna le informazioni del sensore |
|       6        | Il sistema risponde con stato 204 Sensor updated |
|       7        | Il sistema conferma la modifica avvenuta con successo |

#### Scenario 10.3: Eliminazione Sensore

| Scenario 10.3  | Eliminazione Sensore |
| :------------: | :------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste |
| Post condizione| Sensore eliminato dal sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore da eliminare |
|       2        | L'operatore seleziona l'opzione "Elimina Sensore" |
|       3        | Il sistema chiede conferma dell'eliminazione |
|       4        | L'operatore conferma l'eliminazione |
|       5        | Il sistema elimina il sensore e le sue misurazioni associate |
|       6        | Il sistema risponde con stato 204 Sensor updated |
|       7        | Il sistema conferma l'eliminazione avvenuta con successo |

#### Scenario 10.4: Errore MAC Address Sensore Già Esistente

| Scenario 10.4  | Errore MAC Address Sensore Già Esistente |
| :------------: | :-------------------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| L'operazione di creazione sensore è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona l'opzione "Aggiungi Sensore" |
|       2        | L'operatore inserisce un MAC address già utilizzato da un altro sensore |
|       3        | Il sistema verifica che il MAC address è già in uso |
|       4        | Il sistema risponde con un errore 409 Conflict |
|       5        | Il sistema mostra il messaggio: "Entity with code xxxxx already exists" |
|       6        | Il sistema richiede l'inserimento di un MAC address diverso |

#### Scenario 10.5: Errore Sensore Collegato a Gateway Inesistente

| Scenario 10.5  | Errore Sensore Collegato a Gateway Inesistente |
| :------------: | :------------------------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| L'operazione di creazione sensore è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di aggiungere un sensore a un gateway inesistente |
|       2        | Il sistema verifica che il gateway richiesto non esiste |
|       3        | Il sistema risponde con un errore 404 Not Found |
|       4        | Il sistema mostra il messaggio: "Entity not found" |

### Caso d'uso 11, UC11: Inserimento Misurazioni

| Attori Coinvolti | Operatore |
| :--------------: | :-------- |
|   Precondizione  | L'operatore è autenticato; Il sensore esiste |
| Post condizione  | Nuove misurazioni inserite nel sistema |
| Scenario Nominale| L'operatore inserisce manualmente o importa misurazioni per un sensore specifico |
|     Varianti     | L'operatore carica un file contenente multiple misurazioni |
|    Eccezioni     | Formato dati non valido; Timestamp duplicati; Sensore inesistente |

#### Scenario 11.1: Inserimento Manuale Misurazione

| Scenario 11.1  | Inserimento Manuale Misurazione |
| :------------: | :------------------------------ |
| Precondizione  | L'operatore è autenticato; Il sensore esiste |
| Post condizione| Nuova misurazione inserita nel sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore seleziona l'opzione "Inserisci Misurazione" |
|       3        | L'operatore inserisce il valore della misurazione e il timestamp in formato ISO 8601 con fuso orario locale |
|       4        | Il sistema verifica la validità dei dati |
|       5        | Il sistema converte il timestamp in UTC |
|       6        | Il sistema registra la nuova misurazione |
|       7        | Il sistema risponde con stato 201 Measurement created |
|       8        | Il sistema conferma l'inserimento avvenuto con successo |

#### Scenario 11.2: Importazione File Misurazioni

| Scenario 11.2  | Importazione File Misurazioni |
| :------------: | :---------------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste |
| Post condizione| Multiple misurazioni importate nel sistema |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore seleziona l'opzione "Importa Misurazioni" |
|       3        | L'operatore seleziona il file da importare (CSV, JSON, ecc.) |
|       4        | Il sistema verifica il formato e la validità del file |
|       5        | Il sistema converte tutti i timestamp in UTC |
|       6        | Il sistema importa tutte le misurazioni valide |
|       7        | Il sistema mostra un riepilogo dell'importazione (misurazioni importate/ignorate) |
|       8        | Il sistema conferma l'importazione avvenuta con successo |

#### Scenario 11.3: Tentativo Inserimento Misurazione con Timestamp Duplicato

| Scenario 11.3  | Tentativo Inserimento Misurazione con Timestamp Duplicato |
| :------------: | :------------------------------------------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste e ha già una misurazione al timestamp specificato |
| Post condizione| L'operazione di inserimento è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore seleziona l'opzione "Inserisci Misurazione" |
|       3        | L'operatore inserisce il valore della misurazione e un timestamp già presente nel sistema |
|       4        | Il sistema verifica che esiste già una misurazione con lo stesso timestamp |
|       5        | Il sistema risponde con un errore 409 Conflict |
|       6        | Il sistema mostra un messaggio: "Measurement with this timestamp already exists" |

#### Scenario 11.4: Conversione Timestamp in UTC

| Scenario 11.4  | Conversione Timestamp in UTC |
| :------------: | :--------------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste |
| Post condizione| Misurazioni memorizzate con timestamp convertito in UTC |
|     Passo#     | Descrizione |
|       1        | L'operatore invia misurazioni con timestamp in formato ISO 8601 con fuso orario locale (es. "2025-02-18T15:30:00+01:00") |
|       2        | Il sistema rileva il fuso orario del timestamp ricevuto |
|       3        | Il sistema converte il timestamp in UTC (es. "2025-02-18T14:30:00Z") |
|       4        | Il sistema memorizza la misurazione con il timestamp UTC |
|       5        | Il sistema conferma il salvataggio della misurazione |

#### Scenario 11.5: Errore Formato Dati Invalido

| Scenario 11.5  | Errore Formato Dati Invalido |
| :------------: | :--------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| L'operazione di inserimento è rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di inviare misurazioni con dati in formato non valido (es. valore non numerico o timestamp non conforme a ISO 8601) |
|       2        | Il sistema verifica la validità dei dati |
|       3        | Il sistema rileva che il formato dei dati non è valido |
|       4        | Il sistema risponde con un errore 400 Bad Request |
|       5        | Il sistema mostra un messaggio di errore dettagliato |

### Caso d'uso 12, UC12: Visualizzazione Misurazioni (Amministratore)

| Attori Coinvolti | Amministratore |
| :--------------: | :------------- |
|   Precondizione  | L'amministratore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione  | L'amministratore visualizza i dati delle misurazioni richieste |
| Scenario Nominale| L'amministratore seleziona sensore, definisce intervallo temporale e visualizza le misurazioni |
|     Varianti     | L'amministratore esporta i dati delle misurazioni |
|    Eccezioni     | Nessun dato disponibile per l'intervallo temporale selezionato; Sensore inesistente |

#### Scenario 12.1: Visualizzazione Storico Misurazioni

| Scenario 12.1  | Visualizzazione Storico Misurazioni |
| :------------: | :---------------------------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| Misurazioni visualizzate per l'intervallo temporale richiesto |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore desiderato |
|       2        | L'amministratore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | L'amministratore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       5        | Il sistema visualizza i dati in formato tabellare e/o grafico |
|       6        | Il sistema risponde con stato 200 OK |

#### Scenario 12.2: Esportazione Misurazioni

| Scenario 12.2  | Esportazione Misurazioni |
| :------------: | :----------------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| File con misurazioni esportato |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore desiderato |
|       2        | L'amministratore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | L'amministratore seleziona l'opzione "Esporta Misurazioni" |
|       4        | L'amministratore seleziona il formato di esportazione (CSV, JSON, ecc.) |
|       5        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       6        | Il sistema genera il file di esportazione nel formato richiesto |
|       7        | Il sistema rende disponibile il file per il download |
|       8        | Il sistema conferma l'esportazione avvenuta con successo |

#### Scenario 12.3: Nessun Dato Disponibile

| Scenario 12.3  | Nessun Dato Disponibile |
| :------------: | :---------------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore esiste ma non ha misurazioni nell'intervallo specificato |
| Post condizione| Messaggio informativo visualizzato |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore desiderato |
|       2        | L'amministratore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | L'amministratore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema cerca le misurazioni nel periodo specificato |
|       5        | Il sistema non trova misurazioni nel periodo specificato |
|       6        | Il sistema restituisce una lista vuota |
|       7        | Il sistema mostra un messaggio informativo "Nessun dato disponibile per il periodo selezionato" |

#### Scenario 12.4: Visualizzazione Timestamp in UTC

| Scenario 12.4  | Visualizzazione Timestamp in UTC |
| :------------: | :------------------------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| Misurazioni visualizzate con timestamp in UTC |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore desiderato |
|       2        | L'amministratore specifica l'intervallo temporale |
|       3        | L'amministratore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       5        | Il sistema visualizza i timestamp delle misurazioni in formato UTC (es. "2025-02-18T14:30:00Z") |
|       6        | L'amministratore può opzionalmente convertire i timestamp nel proprio fuso orario locale |

#### Scenario 12.5: Errore Sensore Inesistente

| Scenario 12.5  | Errore Sensore Inesistente |
| :------------: | :------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| Richiesta di visualizzazione rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore tenta di visualizzare misurazioni di un sensore inesistente |
|       2        | Il sistema verifica l'esistenza del sensore |
|       3        | Il sistema rileva che il sensore richiesto non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |

#### Scenario 12.6: Errore Autenticazione Non Valida

| Scenario 12.6  | Errore Autenticazione Non Valida |
| :------------: | :------------------------------- |
| Precondizione  | L'amministratore utilizza un token scaduto o non valido |
| Post condizione| Accesso negato alle misurazioni |
|     Passo#     | Descrizione |
|       1        | L'amministratore tenta di visualizzare le misurazioni |
|       2        | Il sistema verifica la validità del token di autenticazione |
|       3        | Il sistema rileva che il token non è valido o è scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | L'amministratore viene reindirizzato alla pagina di login |

#### Scenario 12.7: Errore Interno del Server

| Scenario 12.7  | Errore Interno del Server |
| :------------: | :------------------------ |
| Precondizione  | L'amministratore è autenticato; Si verifica un problema interno al server |
| Post condizione| Impossibilità di completare la visualizzazione delle misurazioni |
|     Passo#     | Descrizione |
|       1        | L'amministratore tenta di visualizzare le misurazioni |
|       2        | Il sistema incontra un errore interno durante l'elaborazione della richiesta |
|       3        | Il sistema risponde con un errore 500 Internal Server Error |
|       4        | Il sistema mostra il messaggio: "Internal server error" |

### Caso d'uso 13, UC13: Visualizzazione Misurazioni (Operatore)

| Attori Coinvolti | Operatore |
| :--------------: | :-------- |
|   Precondizione  | L'operatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione  | L'operatore visualizza i dati delle misurazioni richieste |
| Scenario Nominale| L'operatore seleziona sensore, definisce intervallo temporale e visualizza le misurazioni |
|     Varianti     | L'operatore esporta i dati delle misurazioni |
|    Eccezioni     | Nessun dato disponibile per l'intervallo temporale selezionato; Sensore inesistente |

#### Scenario 13.1: Visualizzazione Storico Misurazioni

| Scenario 13.1  | Visualizzazione Storico Misurazioni |
| :------------: | :---------------------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| Misurazioni visualizzate per l'intervallo temporale richiesto |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | L'operatore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       5        | Il sistema visualizza i dati in formato tabellare e/o grafico |
|       6        | Il sistema risponde con stato 200 OK |


#### Scenario 13.2: Esportazione Misurazioni

| Scenario 13.2  | Esportazione Misurazioni |
| :------------: | :----------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| File con misurazioni esportato |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | L'operatore seleziona l'opzione "Esporta Misurazioni" |
|       4        | L'operatore seleziona il formato di esportazione (CSV, JSON, ecc.) |
|       5        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       6        | Il sistema genera il file di esportazione nel formato richiesto |
|       7        | Il sistema rende disponibile il file per il download |
|       8        | Il sistema conferma l'esportazione avvenuta con successo |

#### Scenario 13.3: Nessun Dato Disponibile

| Scenario 13.3  | Nessun Dato Disponibile |
| :------------: | :---------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste ma non ha misurazioni nell'intervallo specificato |
| Post condizione| Messaggio informativo visualizzato |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | L'operatore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema cerca le misurazioni nel periodo specificato |
|       5        | Il sistema non trova misurazioni nel periodo specificato |
|       6        | Il sistema restituisce una lista vuota |
|       7        | Il sistema mostra un messaggio informativo "Nessun dato disponibile per il periodo selezionato" |

#### Scenario 13.4: Visualizzazione Timestamp in UTC

| Scenario 13.4  | Visualizzazione Timestamp in UTC |
| :------------: | :------------------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| Misurazioni visualizzate con timestamp in UTC |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore specifica l'intervallo temporale |
|       3        | L'operatore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       5        | Il sistema visualizza i timestamp delle misurazioni in formato UTC (es. "2025-02-18T14:30:00Z") |
|       6        | L'operatore può opzionalmente convertire i timestamp nel proprio fuso orario locale |

| Scenario 13.5  | Errore Sensore Inesistente |
| :------------: | :------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| Richiesta di visualizzazione rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di visualizzare misurazioni di un sensore inesistente |
|       2        | Il sistema verifica l'esistenza del sensore |
|       3        | Il sistema rileva che il sensore richiesto non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |

#### Scenario 13.6: Errore Autenticazione Non Valida

| Scenario 13.6  | Errore Autenticazione Non Valida |
| :------------: | :------------------------------- |
| Precondizione  | L'operatore utilizza un token scaduto o non valido |
| Post condizione| Accesso negato alle misurazioni |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di visualizzare le misurazioni |
|       2        | Il sistema verifica la validità del token di autenticazione |
|       3        | Il sistema rileva che il token non è valido o è scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | L'operatore viene reindirizzato alla pagina di login |

#### Scenario 13.7: Errore Interno del Server

| Scenario 13.7  | Errore Interno del Server |
| :------------: | :------------------------ |
| Precondizione  | L'operatore è autenticato; Si verifica un problema interno al server |
| Post condizione| Impossibilità di completare la visualizzazione delle misurazioni |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di visualizzare le misurazioni |
|       2        | Il sistema incontra un errore interno durante l'elaborazione della richiesta |
|       3        | Il sistema risponde con un errore 500 Internal Server Error |
|       4        | Il sistema mostra il messaggio: "Internal server error" |

### Caso d'uso 14, UC14: Visualizzazione Misurazioni (Visualizzatore)

| Attori Coinvolti | Visualizzatore |
| :--------------: | :------------- |
|   Precondizione  | Il visualizzatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione  | Il visualizzatore visualizza i dati delle misurazioni richieste |
| Scenario Nominale| Il visualizzatore seleziona sensore, definisce intervallo temporale e visualizza le misurazioni |
|     Varianti     | Il visualizzatore esporta i dati delle misurazioni |
|    Eccezioni     | Nessun dato disponibile per l'intervallo temporale selezionato; Sensore inesistente |

#### Scenario 14.1: Visualizzazione Storico Misurazioni

| Scenario 14.1  | Visualizzazione Storico Misurazioni |
| :------------: | :---------------------------------- |
| Precondizione  | Il visualizzatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| Misurazioni visualizzate per l'intervallo temporale richiesto |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore seleziona il sensore desiderato |
|       2        | Il visualizzatore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | Il visualizzatore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       5        | Il sistema visualizza i dati in formato tabellare e/o grafico |
|       6        | Il sistema risponde con stato 200 OK |

#### Scenario 14.2: Esportazione Misurazioni

| Scenario 14.2  | Esportazione Misurazioni |
| :------------: | :----------------------- |
| Precondizione  | Il visualizzatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| File con misurazioni esportato |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore seleziona il sensore desiderato |
|       2        | Il visualizzatore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | Il visualizzatore seleziona l'opzione "Esporta Misurazioni" |
|       4        | Il visualizzatore seleziona il formato di esportazione (CSV, JSON, ecc.) |
|       5        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       6        | Il sistema genera il file di esportazione nel formato richiesto |
|       7        | Il sistema rende disponibile il file per il download |
|       8        | Il sistema conferma l'esportazione avvenuta con successo |

#### Scenario 14.3: Nessun Dato Disponibile

| Scenario 14.3  | Nessun Dato Disponibile |
| :------------: | :---------------------- |
| Precondizione  | Il visualizzatore è autenticato; Il sensore esiste ma non ha misurazioni nell'intervallo specificato |
| Post condizione| Messaggio informativo visualizzato |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore seleziona il sensore desiderato |
|       2        | Il visualizzatore specifica l'intervallo temporale (data/ora inizio e fine) in formato ISO 8601 |
|       3        | Il visualizzatore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema cerca le misurazioni nel periodo specificato |
|       5        | Il sistema non trova misurazioni nel periodo specificato |
|       6        | Il sistema restituisce una lista vuota |
|       7        | Il sistema mostra un messaggio informativo "Nessun dato disponibile per il periodo selezionato" |

#### Scenario 14.4: Visualizzazione Timestamp in UTC

| Scenario 14.4  | Visualizzazione Timestamp in UTC |
| :------------: | :------------------------------- |
| Precondizione  | Il visualizzatore è autenticato; Il sensore esiste e ha misurazioni |
| Post condizione| Misurazioni visualizzate con timestamp in UTC |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore seleziona il sensore desiderato |
|       2        | Il visualizzatore specifica l'intervallo temporale |
|       3        | Il visualizzatore seleziona l'opzione "Visualizza Misurazioni" |
|       4        | Il sistema recupera tutte le misurazioni nel periodo specificato |
|       5        | Il sistema visualizza i timestamp delle misurazioni in formato UTC (es. "2025-02-18T14:30:00Z") |
|       6        | Il visualizzatore può opzionalmente convertire i timestamp nel proprio fuso orario locale |

#### Scenario 14.5: Errore Sensore Inesistente

| Scenario 14.5  | Errore Sensore Inesistente |
| :------------: | :------------------------- |
| Precondizione  | Il visualizzatore è autenticato |
| Post condizione| Richiesta di visualizzazione rifiutata |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di visualizzare misurazioni di un sensore inesistente |
|       2        | Il sistema verifica l'esistenza del sensore |
|       3        | Il sistema rileva che il sensore richiesto non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |

#### Scenario 14.6: Errore Autenticazione Non Valida

| Scenario 14.6  | Errore Autenticazione Non Valida |
| :------------: | :------------------------------- |
| Precondizione  | Il visualizzatore utilizza un token scaduto o non valido |
| Post condizione| Accesso negato alle misurazioni |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di visualizzare le misurazioni |
|       2        | Il sistema verifica la validità del token di autenticazione |
|       3        | Il sistema rileva che il token non è valido o è scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | Il visualizzatore viene reindirizzato alla pagina di login |

#### Scenario 14.7: Errore Interno del Server

| Scenario 14.7  | Errore Interno del Server |
| :------------: | :------------------------ |
| Precondizione  | Il visualizzatore è autenticato; Si verifica un problema interno al server |
| Post condizione| Impossibilità di completare la visualizzazione delle misurazioni |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di visualizzare le misurazioni |
|       2        | Il sistema incontra un errore interno durante l'elaborazione della richiesta |
|       3        | Il sistema risponde con un errore 500 Internal Server Error |
|       4        | Il sistema mostra il messaggio: "Internal server error" |

### Caso d'uso 15, UC15: Analisi Statistica (Amministratore)

| Attori Coinvolti | Amministratore |
| :--------------: | :------------- |
|   Precondizione  | L'amministratore è autenticato; Il sensore ha misurazioni sufficienti per l'analisi |
| Post condizione  | Analisi statistica eseguita e visualizzata |
| Scenario Nominale| L'amministratore seleziona sensore e intervallo temporale, il sistema calcola media, varianza e soglie, identificando gli outlier |
|     Varianti     | L'amministratore esporta report di analisi statistica |
|    Eccezioni     | Dati insufficienti per statistiche significative; Sensore inesistente |

#### Scenario 15.1: Identificazione Outlier

| Scenario 15.1  | Identificazione Outlier |
| :------------: | :---------------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore ha misurazioni sufficienti |
| Post condizione| Outlier identificati e visualizzati |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore desiderato |
|       2        | L'amministratore specifica l'intervallo temporale |
|       3        | L'amministratore seleziona l'opzione "Analisi Statistica" |
|       4        | Il sistema calcola la media (μ) delle misurazioni |
|       5        | Il sistema calcola la varianza (σ²) delle misurazioni |
|       6        | Il sistema calcola le soglie: superiore (μ + 2σ) e inferiore (μ - 2σ) |
|       7        | Il sistema identifica i valori che superano le soglie come outlier |
|       8        | Il sistema evidenzia gli outlier nella visualizzazione dei dati |

#### Scenario 15.2: Visualizzazione Outlier con Thresholds

| Scenario 15.2  | Visualizzazione Outlier con Thresholds |
| :------------: | :------------------------------------ |
| Precondizione  | L'amministratore è autenticato; Il sensore ha misurazioni sufficienti |
| Post condizione| Outlier identificati con soglie visualizzate |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore desiderato |
|       2        | L'amministratore specifica l'intervallo temporale |
|       3        | L'amministratore seleziona l'opzione "Analisi Outlier" |
|       4        | Il sistema calcola la media (μ) delle misurazioni |
|       5        | Il sistema calcola la varianza (σ²) delle misurazioni |
|       6        | Il sistema calcola le soglie: superiore (μ + 2σ) e inferiore (μ - 2σ) |
|       7        | Il sistema contrassegna i valori che superano le soglie come outlier (isOutlier=true) |
|       8        | Il sistema visualizza la lista degli outlier insieme alle soglie calcolate |
|       9        | L'amministratore può esportare il report con i dati statistici e gli outlier |

#### Scenario 15.3: Errore Dati Insufficienti per Analisi Statistica

| Scenario 15.3  | Errore Dati Insufficienti per Analisi Statistica |
| :------------: | :--------------------------------------------- |
| Precondizione  | L'amministratore è autenticato; Il sensore esiste ma ha pochi dati |
| Post condizione| Analisi statistica non eseguibile |
|     Passo#     | Descrizione |
|       1        | L'amministratore seleziona il sensore desiderato |
|       2        | L'amministratore specifica l'intervallo temporale |
|       3        | L'amministratore seleziona l'opzione "Analisi Statistica" |
|       4        | Il sistema verifica la quantità di dati disponibili |
|       5        | Il sistema determina che i dati sono insufficienti per un'analisi statistica significativa |
|       6        | Il sistema risponde con un errore 400 Bad Request |
|       7        | Il sistema mostra il messaggio: "Insufficient data for statistical analysis" |

#### Scenario 15.4: Errore Sensore Inesistente

| Scenario 15.4  | Errore Sensore Inesistente |
| :------------: | :------------------------- |
| Precondizione  | L'amministratore è autenticato |
| Post condizione| Richiesta di analisi rifiutata |
|     Passo#     | Descrizione |
|       1        | L'amministratore tenta di analizzare dati di un sensore inesistente |
|       2        | Il sistema verifica l'esistenza del sensore |
|       3        | Il sistema rileva che il sensore richiesto non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |

#### Scenario 15.5: Errore Autenticazione Non Valida

| Scenario 15.5  | Errore Autenticazione Non Valida |
| :------------: | :------------------------------- |
| Precondizione  | L'amministratore utilizza un token scaduto o non valido |
| Post condizione| Accesso negato all'analisi statistica |
|     Passo#     | Descrizione |
|       1        | L'amministratore tenta di eseguire un'analisi statistica |
|       2        | Il sistema verifica la validità del token di autenticazione |
|       3        | Il sistema rileva che il token non è valido o è scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | L'amministratore viene reindirizzato alla pagina di login |

#### Scenario 15.6: Errore Interno del Server

| Scenario 15.6  | Errore Interno del Server |
| :------------: | :------------------------ |
| Precondizione  | L'amministratore è autenticato; Si verifica un problema interno al server |
| Post condizione| Impossibilità di completare l'analisi statistica |
|     Passo#     | Descrizione |
|       1        | L'amministratore tenta di eseguire un'analisi statistica |
|       2        | Il sistema incontra un errore interno durante l'elaborazione della richiesta |
|       3        | Il sistema risponde con un errore 500 Internal Server Error |
|       4        | Il sistema mostra il messaggio: "Internal server error" |

### Caso d'uso 16, UC16: Analisi Statistica (Operatore)

| Attori Coinvolti | Operatore |
| :--------------: | :-------- |
|   Precondizione  | L'operatore è autenticato; Il sensore ha misurazioni sufficienti per l'analisi |
| Post condizione  | Analisi statistica eseguita e visualizzata |
| Scenario Nominale| L'operatore seleziona sensore e intervallo temporale, il sistema calcola media, varianza e soglie, identificando gli outlier |
|     Varianti     | L'operatore esporta report di analisi statistica |
|    Eccezioni     | Dati insufficienti per statistiche significative; Sensore inesistente |

#### Scenario 16.1: Identificazione Outlier

| Scenario 16.1  | Identificazione Outlier |
| :------------: | :---------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore ha misurazioni sufficienti |
| Post condizione| Outlier identificati e visualizzati |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore specifica l'intervallo temporale |
|       3        | L'operatore seleziona l'opzione "Analisi Statistica" |
|       4        | Il sistema calcola la media (μ) delle misurazioni |
|       5        | Il sistema calcola la varianza (σ²) delle misurazioni |
|       6        | Il sistema calcola le soglie: superiore (μ + 2σ) e inferiore (μ - 2σ) |
|       7        | Il sistema identifica i valori che superano le soglie come outlier |
|       8        | Il sistema evidenzia gli outlier nella visualizzazione dei dati |

#### Scenario 16.2: Visualizzazione Outlier con Thresholds

| Scenario 16.2  | Visualizzazione Outlier con Thresholds |
| :------------: | :------------------------------------ |
| Precondizione  | L'operatore è autenticato; Il sensore ha misurazioni sufficienti |
| Post condizione| Outlier identificati con soglie visualizzate |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore specifica l'intervallo temporale |
|       3        | L'operatore seleziona l'opzione "Analisi Outlier" |
|       4        | Il sistema calcola la media (μ) delle misurazioni |
|       5        | Il sistema calcola la varianza (σ²) delle misurazioni |
|       6        | Il sistema calcola le soglie: superiore (μ + 2σ) e inferiore (μ - 2σ) |
|       7        | Il sistema contrassegna i valori che superano le soglie come outlier (isOutlier=true) |
|       8        | Il sistema visualizza la lista degli outlier insieme alle soglie calcolate |
|       9        | L'operatore può esportare il report con i dati statistici e gli outlier |

#### Scenario 16.3: Errore Dati Insufficienti per Analisi Statistica

| Scenario 16.3  | Errore Dati Insufficienti per Analisi Statistica |
| :------------: | :--------------------------------------------- |
| Precondizione  | L'operatore è autenticato; Il sensore esiste ma ha pochi dati |
| Post condizione| Analisi statistica non eseguibile |
|     Passo#     | Descrizione |
|       1        | L'operatore seleziona il sensore desiderato |
|       2        | L'operatore specifica l'intervallo temporale |
|       3        | L'operatore seleziona l'opzione "Analisi Statistica" |
|       4        | Il sistema verifica la quantità di dati disponibili |
|       5        | Il sistema determina che i dati sono insufficienti per un'analisi statistica significativa |
|       6        | Il sistema risponde con un errore 400 Bad Request |
|       7        | Il sistema mostra il messaggio: "Insufficient data for statistical analysis" |

#### Scenario 16.4: Errore Sensore Inesistente

| Scenario 16.4  | Errore Sensore Inesistente |
| :------------: | :------------------------- |
| Precondizione  | L'operatore è autenticato |
| Post condizione| Richiesta di analisi rifiutata |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di analizzare dati di un sensore inesistente |
|       2        | Il sistema verifica l'esistenza del sensore |
|       3        | Il sistema rileva che il sensore richiesto non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |

#### Scenario 16.5: Errore Autenticazione Non Valida 

| Scenario 16.5  | Errore Autenticazione Non Valida |
| :------------: | :------------------------------- |
| Precondizione  | L'operatore utilizza un token scaduto o non valido |
| Post condizione| Accesso negato all'analisi statistica |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di eseguire un'analisi statistica |
|       2        | Il sistema verifica la validità del token di autenticazione |
|       3        | Il sistema rileva che il token non è valido o è scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | L'operatore viene reindirizzato alla pagina di login |

#### Scenario 16.6: Errore Interno del Server

| Scenario 16.6  | Errore Interno del Server |
| :------------: | :------------------------ |
| Precondizione  | L'operatore è autenticato; Si verifica un problema interno al server |
| Post condizione| Impossibilità di completare l'analisi statistica |
|     Passo#     | Descrizione |
|       1        | L'operatore tenta di eseguire un'analisi statistica |
|       2        | Il sistema incontra un errore interno durante l'elaborazione della richiesta |
|       3        | Il sistema risponde con un errore 500 Internal Server Error |
|       4        | Il sistema mostra il messaggio: "Internal server error" |

### Caso d'uso 17, UC17: Analisi Statistica (Visualizzatore)

| Attori Coinvolti | Visualizzatore |
| :--------------: | :------------- |
|   Precondizione  | Il visualizzatore è autenticato; Il sensore ha misurazioni sufficienti per l'analisi |
| Post condizione  | Analisi statistica eseguita e visualizzata |
| Scenario Nominale| Il visualizzatore seleziona sensore e intervallo temporale, il sistema calcola media, varianza e soglie, identificando gli outlier |
|     Varianti     | Il visualizzatore esporta report di analisi statistica |
|    Eccezioni     | Dati insufficienti per statistiche significative; Sensore inesistente |

#### Scenario 17.1: Identificazione Outlier

| Scenario 17.1  | Identificazione Outlier |
| :------------: | :---------------------- |
| Precondizione  | Il visualizzatore è autenticato; Il sensore ha misurazioni sufficienti |
| Post condizione| Outlier identificati e visualizzati |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore seleziona il sensore desiderato |
|       2        | Il visualizzatore specifica l'intervallo temporale |
|       3        | Il visualizzatore seleziona l'opzione "Analisi Statistica" |
|       4        | Il sistema calcola la media (μ) delle misurazioni |
|       5        | Il sistema calcola la varianza (σ²) delle misurazioni |
|       6        | Il sistema calcola le soglie: superiore (μ + 2σ) e inferiore (μ - 2σ) |
|       7        | Il sistema identifica i valori che superano le soglie come outlier |
|       8        | Il sistema evidenzia gli outlier nella visualizzazione dei dati |

#### Scenario 17.2: Visualizzazione Outlier con Thresholds

| Scenario 17.2  | Visualizzazione Outlier con Thresholds |
| :------------: | :------------------------------------ |
| Precondizione  | Il visualizzatore è autenticato; Il sensore ha misurazioni sufficienti |
| Post condizione| Outlier identificati con soglie visualizzate |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore seleziona il sensore desiderato |
|       2        | Il visualizzatore specifica l'intervallo temporale |
|       3        | Il visualizzatore seleziona l'opzione "Analisi Outlier" |
|       4        | Il sistema calcola la media (μ) delle misurazioni |
|       5        | Il sistema calcola la varianza (σ²) delle misurazioni |
|       6        | Il sistema calcola le soglie: superiore (μ + 2σ) e inferiore (μ - 2σ) |
|       7        | Il sistema contrassegna i valori che superano le soglie come outlier (isOutlier=true) |
|       8        | Il sistema visualizza la lista degli outlier insieme alle soglie calcolate |
|       9        | Il visualizzatore può esportare il report con i dati statistici e gli outlier |

#### Scenario 17.3: Errore Dati Insufficienti per Analisi Statistica

| Scenario 17.3  | Errore Dati Insufficienti per Analisi Statistica |
| :------------: | :--------------------------------------------- |
| Precondizione  | Il visualizzatore è autenticato; Il sensore esiste ma ha pochi dati |
| Post condizione| Analisi statistica non eseguibile |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore seleziona il sensore desiderato |
|       2        | Il visualizzatore specifica l'intervallo temporale |
|       3        | Il visualizzatore seleziona l'opzione "Analisi Statistica" |
|       4        | Il sistema verifica la quantità di dati disponibili |
|       5        | Il sistema determina che i dati sono insufficienti per un'analisi statistica significativa |
|       6        | Il sistema risponde con un errore 400 Bad Request |
|       7        | Il sistema mostra il messaggio: "Insufficient data for statistical analysis" |

#### Scenario 17.4: Errore Sensore Inesistente

| Scenario 17.4  | Errore Sensore Inesistente |
| :------------: | :------------------------- |
| Precondizione  | Il visualizzatore è autenticato |
| Post condizione| Richiesta di analisi rifiutata |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di analizzare dati di un sensore inesistente |
|       2        | Il sistema verifica l'esistenza del sensore |
|       3        | Il sistema rileva che il sensore richiesto non esiste |
|       4        | Il sistema risponde con un errore 404 Not Found |
|       5        | Il sistema mostra il messaggio: "Entity not found" |
#### Scenario 17.5: Errore Autenticazione Non Valida

| Scenario 17.5  | Errore Autenticazione Non Valida |
| :------------: | :------------------------------- |
| Precondizione  | Il visualizzatore utilizza un token scaduto o non valido |
| Post condizione| Accesso negato all'analisi statistica |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di eseguire un'analisi statistica |
|       2        | Il sistema verifica la validità del token di autenticazione |
|       3        | Il sistema rileva che il token non è valido o è scaduto |
|       4        | Il sistema risponde con un errore 401 Unauthorized |
|       5        | Il sistema mostra il messaggio: "Unauthorized: Invalid token format" |
|       6        | Il visualizzatore viene reindirizzato alla pagina di login |

#### Scenario 17.6: Errore Interno del Server

| Scenario 17.6  | Errore Interno del Server |
| :------------: | :------------------------ |
| Precondizione  | Il visualizzatore è autenticato; Si verifica un problema interno al server |
| Post condizione| Impossibilità di completare l'analisi statistica |
|     Passo#     | Descrizione |
|       1        | Il visualizzatore tenta di eseguire un'analisi statistica |
|       2        | Il sistema incontra un errore interno durante l'elaborazione della richiesta |
|       3        | Il sistema risponde con un errore 500 Internal Server Error |
|       4        | Il sistema mostra il messaggio: "Internal server error" |
# Glossary


```plantuml
@startuml

' Definizione delle classi utente
class User {
  +username: String
  +name: String
  +surname: String
  +password: String
  +Role: enum {Admin, Operator, Viewer}
}

class Admin
class Operator
class Viewer

' Relazioni tra ruoli e utenti
Admin  --|> User
Operator  --|> User
Viewer  --|> User
Admin  -- User :gestisce

' Classe Network
class Network {
  +code: String
  +name: String
  +description: String
}

' Classe Gateway
class Gateway {
  +MAC Address: String
  +name: String
}

' Classe Sensor
class Sensors {
  +MAC Address: String
  +name: String
}

' Classe Measurements
class Measurments {
  +value: Float
  +timestamp: Date
  +isOutlier: boolean
}

' Associazioni e cardinalità
Admin "0..*" --> "0..*" Network 
Admin  -->  Sensors 
Admin  -->  Gateway 
User "0..*" --> "0..*" Measurments : consulta

Sensors "1" --> "0..*" Measurments

Network "1" --> "0..*" Gateway : contiene
Operator "0..*" --> "0..*" Network : gestisce
Operator "0..*" --> "0..*" Gateway 
Operator "0..*" --> "0..*" Sensors 
Gateway "1" --> "0..*" Sensors

note right of Measurments
  Il sistema prende le misurazioni dal sensore
  e le converte da UTC in ISO8601
end note

@enduml
```


# System Design



![Logo](Immagini/SystemDesign.png)



# Deployment Diagram


![DeploymentDiagram](./Immagini/DeploymentD2.drawio.png)
