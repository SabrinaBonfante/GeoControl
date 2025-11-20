# Test Report

<The goal of this document is to explain how the application was tested, detailing how the test cases were defined and what they cover>

# Contents

- [Test Report](#test-report)
- [Contents](#contents)
- [Dependency graph](#dependency-graph)
- [Integration approach](#integration-approach)
- [Tests](#tests)
- [Coverage](#coverage)
  - [Coverage of FR](#coverage-of-fr)
  - [Coverage white box](#coverage-white-box)

# Dependency graph

![Dependency Graph](./Immagini/Graph.jpg)

# Integration approach

    <Write here the integration sequence you adopted, in general terms (top down, bottom up, mixed) and as sequence

    (ex: step1: unit A, step 2: unit A+B, step 3: unit A+B+C, etc)>

    <Some steps may  correspond to unit testing (ex step1 in ex above)>

    <One step will  correspond to API testing, or testing unit route.js>
  La sequenza di integrazione adottata segue un approccio bottom-up, iniziando dal testing dei moduli di più basso livello e indipendenti (repository, che includono la logica di accesso ai dati tramite i DAO), per poi passare gradualmente all’integrazione con i componenti di livello superiore (controller, routes, API).
  Le singole unità di codice sono state testate isolatamente tramite oggetti mock per simulare le dipendenze, mentre i test di integrazione hanno verificato la corretta interazione tra i vari componenti.
  Infine, i test end-to-end (E2E) hanno validato il funzionamento dell’intero stack applicativo tramite chiamate HTTP reali.


**Step dell’integrazione:**
1. **Unit test dei repository**
    Unit test dei repository/DAO
    Esempio: `MeasurementRepository`, `NetworkRepository`, `SensorRepository`, `GatewayRepository`, `UserRepository` sono stati testati in isolamento con database SQLite in-memory, verificando tutte le operazioni CRUD e la gestione degli errori.

2. **Integration test dei controller**
    Integration test dei controller
    Esempio: `measurementController`, `networkController`, `sensorController`, `gatewayController`, `userController` sono stati testati con repository mockati, per verificare la logica di business e la corretta gestione delle risposte.

3. **Integration test delle routes**
    Integration test delle routes
    Le route (es. `/api/v1/networks`, `/api/v1/gateways`,
    `/api/v1/sensors`, `/api/v1/measurements`) sono state testate con controller mockati, per assicurare la corretta gestione delle richieste HTTP, dei parametri e degli errori.

4. **API/E2E testing**
    API/E2E testing
    Utilizzando Supertest, sono stati eseguiti test end-to-end su tutto lo stack applicativo, simulando chiamate reali alle API e verificando la corretta integrazione tra tutti i livelli (inclusa la validazione OpenAPI).

# Tests

<in the table below list the test cases defined For each test report the object tested, the test level (API, integration, unit) and the technique used to define the test case (BB/ eq partitioning, BB/ boundary, WB/ statement coverage, etc)> <split the table if needed>

| Test case name | Object(s) tested | Test level | Technique used |
| :------------: | :--------------: | :--------: | :------------: |
|                |                  |            |                |


| Test case name                                      | Object(s) tested                                        | Test level    | Technique used                        |
|-----------------------------------------------------|------------------------------------------------------------------|---------------|---------------------------------------|
| Repository (success, error, edge cases)        | MeasurementRepository, NetworkRepository, SensorRepository,      | Unit          |  WB / Statement Coverage  |
|                                                     | GatewayRepository, UserRepository                                |    |                                       |
| Statistiche e outlier repository                    | MeasurementRepository                                            | Unit          | WB / Statement Coverage |
|                                                     |                                                                  |    |                                       |
| Controller logic (valid/invalid input, mapping)     | measurementController, networkController, sensorController,      | Integration   | BB / Equivalence, Boundary, Mock      |
|                                                     | gatewayController, userController                                |     |                                       |
| Route validation (auth, params, error, OpenAPI)     | /api/v1/networks, /api/v1/gateways, /api/v1/sensors,            | Integration   | BB / Equivalence, Boundary, Error, Mock     |
|                                                     | /api/v1/measurements, /api/v1/users                              |     |                                       |
| API: GET/POST/PATCH/DELETE network              |  /api/v1/networks                          | API/E2E       | BB / Equivalence, Boundary, Error     |
| API: POST/GET/PATCH/DELETE gateway              |  /api/v1/networks/:code/gateways           | API/E2E       | BB / Equivalence, Boundary, Error     |
| API: POST/GET/PATCH/DELETE sensor               |  /api/v1/networks/:code/gateways/:mac/sensors | API/E2E    | BB / Equivalence, Boundary, Error     |
| API: POST/GET measurements (filter, stats, outlier) |  /api/v1/networks/:code/measurements,                   | API/E2E       | BB / Equivalence, Boundary, Error |
|                                                     | /api/v1/networks/:code/stats, /outliers,                        |    |                                       |
|                                                     | /api/v1/networks/:code/gateways/:mac/sensors/:mac/,/stats,/outliers  |               |                                       |
| API: permessi e ruoli                              | Tutte le route protette                                         | API/E2E       | BB / Equivalence, Error |
| API: gestione errori (400, 401, 403, 404, 409)     | Tutte le route                                                 | API/E2E       | BB / Error, Boundary                  |

# Coverage

## Coverage of FR

| Functional Requirement ID | Description | Test(s) |
| :----------------------: | :---------- | :------ |
| **FR1** | **Authentication** | |
| FR1.1 | Authenticate user | 4 |
| **FR2** | **Manage users** | |
| FR2.1 | Retrieve all users | 3 |
| FR2.2 | Create a new user | 8 |
| FR2.3 | Retrieve a specific user | 8 |
| FR2.4 | Delete a specific user | 5 |
| **FR3** | **Manage networks** | |
| FR3.1 | Retrieve all networks | 11 |
| FR3.2 | Create a new network | 11 |
| FR3.3 | Retrieve a specific network | 9 |
| FR3.4 | Update a network | 13 |
| FR3.5 | Delete a specific network | 10 |
| **FR4** | **Manage gateways** | |
| FR4.1 | Retrieve all gateways of a network | 8 |
| FR4.2 | Create a new gateway for a network | 10 |
| FR4.3 | Retrieve a specific gateway | 7 |
| FR4.4 | Update a gateway | 10 |
| FR4.5 | Delete a specific gateway | 10 |
| **FR5** | **Manage sensors** | |
| FR5.1 | Retrieve all sensors of a gateway | 11 |
| FR5.2 | Create a new sensor for a gateway | 12 |
| FR5.3 | Retrieve a specific sensor | 11 |
| FR5.4 | Update a sensor | 13 |
| FR5.5 | Delete a specific sensor | 12 |
| **FR6** | **Manage measurements** | |
| FR6.1 | Retrieve measurements for sensors of a network | 24 |
| FR6.2 | Retrieve statistics for sensors of a network | 15 |
| FR6.3 | Retrieve outliers for sensors of a network | 12 |
| FR6.4 | Store measurements for a sensor | 21 |
| FR6.5 | Retrieve measurements for a specific sensor | 25 |
| FR6.6 | Retrieve statistics for a specific sensor | 17 |
| FR6.7 | Retrieve outliers for a specific sensor | 16 |

## Coverage white box

Report here the screenshot of coverage values obtained with jest-- coverage
![Coverage](./Immagini/coverage.jpg)