 
import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { Gateway } from "@models/dto/Gateway";

let networkId: string;
let gatewayMac: string; // Gateway principale (usato in GET singolo e DELETE quando non specificato)
let gatewayToDeleteAdmin: string;
let gatewayToDeleteOperator: string;
let gatewayMacUpdateAdmin: string;
let gatewayMacUpdateOperator: string;
let gatewayMacUpdateViewer: string;
let gatewayMacUpdateBase: Gateway;
let adminToken: string;
let operatorToken: string;
let viewerToken: string;

describe('Gateway E2E Tests', () => {
  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e(); // pulizia del database
  });

  // Creiamo una rete e alcuni gateway di supporto PRIMA di ogni test
  beforeEach(async () => {
    // Creazione rete di test
    const networkRes = await request(app)
      .post('/api/v1/networks')
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ code: 'TESTNET', name: 'Test Network' });
    expect(networkRes.status).toBe(201);
    networkId = networkRes.body.code || networkRes.body.id || 'TESTNET';

    // Creazione del gateway principale (usato per GET singolo e DELETE non specificato)
    const gatewayRes = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:01', name: 'Test Gateway', description: 'Primary Gateway' });
    expect(gatewayRes.status).toBe(201);
    gatewayMac = gatewayRes.body.macAddress || gatewayRes.body.id || '00:00:00:00:00:01';

    // Gateway dedicato per update con admin
    const gwAdmin = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:97', name: 'Gateway Update Admin', description: 'Gateway per update admin' });
    expect(gwAdmin.status).toBe(201);
    gatewayMacUpdateAdmin = gwAdmin.body.macAddress || gwAdmin.body.id || '00:00:00:00:00:97';

    // Gateway dedicato per update con operator
    const gwOperator = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:96', name: 'Gateway Update Operator', description: 'Gateway per update operator' });
    expect(gwOperator.status).toBe(201);
    gatewayMacUpdateOperator = gwOperator.body.macAddress || gwOperator.body.id || '00:00:00:00:00:96';

    // Gateway dedicato per update con viewer (verrà usato per test di autorizzazione)
    const gwViewer = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:94', name: 'Gateway Update Viewer', description: 'Gateway per update viewer' });
    expect(gwViewer.status).toBe(201);
    gatewayMacUpdateViewer = gwViewer.body.macAddress || gwViewer.body.id || '00:00:00:00:00:94';

    // Gateway dedicato per update base
    const gwBase = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:95', name: 'Gateway Update Base', description: 'Gateway per test di modifica' });
    expect(gwBase.status).toBe(201);
    gatewayMacUpdateBase = gwBase.body.macAddress || gwBase.body.id || '00:00:00:00:00:95';

    // Gateway dedicato per DELETE con admin
    const gwDelAdmin = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:99', name: 'Gateway Delete Admin', description: 'Gateway per test di cancellazione' });
    expect(gwDelAdmin.status).toBe(201);
    gatewayToDeleteAdmin = gwDelAdmin.body.macAddress || gwDelAdmin.body.id || '00:00:00:00:00:99';

    // Gateway dedicato per DELETE con operator
    const gwDelOperator = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:98', name: 'Gateway Delete Operator', description: 'Gateway per test di cancellazione' });
    expect(gwDelOperator.status).toBe(201);
    gatewayToDeleteOperator = gwDelOperator.body.macAddress || gwDelOperator.body.id || '00:00:00:00:00:98';
  });

  // Pulizia: eliminazione della rete (che elimina anche tutti i gateway associati)
  afterEach(async () => {
    await request(app)
      .delete(`/api/v1/networks/${networkId}`)
      .set("Authorization", `Bearer ${adminToken}`);
  });

  // --- 1. Test GET (collezione) --- (5 test)
  describe("GET /networks/:networkCode/gateways", () => {
    describe("Using Admin Token", () => {
      it("should get all gateways (200)", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
      });
    });
    describe("Using Operator Token", () => {
      it("should get all gateways (200)", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${operatorToken}`);
        expect(res.status).toBe(200);
      });
    });
    describe("Using Viewer Token", () => {
      it("should get all gateways (200)", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${viewerToken}`);
        expect(res.status).toBe(200);
      });
    });
    describe("When Unauthorized", () => {
      it("should return 401", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways`);
        expect(res.status).toBe(401);
      });
    });
    describe("When Network Not Found", () => {
      it("should return 404", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/INVALID_NETWORK/gateways`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(404);
      });
    });
  });

  // --- 2. Test POST (8 test)
  describe("POST /networks/:networkCode/gateways", () => {
    describe("Using Admin Token", () => {
      it("should create a new gateway and return 201", async () => {
        const gatewayData = { macAddress: "00:00:00:00:00:02", name: "GW01", description: "Primary Gateway" };
        const res = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(gatewayData);
        expect(res.status).toBe(201);
      });
    });
    describe("Using Operator Token", () => {
      it("should create a new gateway and return 201", async () => {
        const gatewayData = { macAddress: "00:00:00:00:00:04", name: "GW Operator", description: "Operator Gateway" };
        const res = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${operatorToken}`)
          .send(gatewayData);
        expect(res.status).toBe(201);
      });
    });
    describe("Invalid Input Data", () => {
      it("should return 400 for invalid input data", async () => {
        const gatewayData = { macAddress: "", name: "", description: "" };
        const res = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(gatewayData);
        expect(res.status).toBe(400);
      });
    });
    describe("When Unauthorized", () => {
      it("should return 401", async () => {
        const gatewayData = { macAddress: "00:00:00:00:00:05", name: "GW Unauthorized", description: "Unauthorized Gateway" };
        const res = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .send(gatewayData);
        expect(res.status).toBe(401);
      });
    });
    describe("Using Viewer Token", () => {
      it("should return 403 when trying to create a gateway with insufficient rights", async () => {
        const gatewayData = { macAddress: "00:00:00:00:00:05", name: "GW Viewer", description: "Viewer Gateway" };
        const res = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${viewerToken}`)
          .send(gatewayData);
        expect(res.status).toBe(403);
      });
    });
    describe("Network not found", () => {
      it("should return 404 when network not found", async () => {
        const gatewayData = { macAddress: "00:00:00:00:00:03", name: "GW NotFound", description: "No network" };
        const res = await request(app)
          .post(`/api/v1/networks/INVALID_NETWORK/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(gatewayData);
        expect(res.status).toBe(404);
      });
    });
    describe("Conflict Cases", () => {
      it("should return 409 if a gateway with the same MAC already exists", async () => {
        const gatewayData = { macAddress: "00:00:00:00:00:01", name: "GW Duplicate", description: "Duplicate Gateway" };
        const res = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(gatewayData);
        expect(res.status).toBe(409);
      });
    });
    describe("Nested Sensors", () => {
      it("should create a new gateway ignoring nested sensors", async () => {
        const gatewayDataWithNestedSensors = {
          macAddress: "00:00:00:00:00:11",
          name: "Gateway with Nested Sensors",
          description: "Only gateway data should be processed",
          sensors: [
            {
              macAddress: "AA:BB:CC:DD:EE:FF",
              name: "Nested Sensor 1",
              description: "Sensor to be ignored"
            },
            {
              macAddress: "11:22:33:44:55:66",
              name: "Nested Sensor 2",
              description: "Sensor to be ignored as well"
            }
          ]
        };
        const res = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(gatewayDataWithNestedSensors);
        expect(res.status).toBe(201);

        const getRes = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${gatewayDataWithNestedSensors.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body.macAddress).toBe(gatewayDataWithNestedSensors.macAddress);
        expect(getRes.body.name).toBe(gatewayDataWithNestedSensors.name);
        expect(getRes.body.description).toBe(gatewayDataWithNestedSensors.description);
        expect(getRes.body.sensors).toBeUndefined();
      });
    });
  });

  // --- 3. Test GET /networks/:networkCode/gateways/:gatewayMac (3 test)
  describe("GET /networks/:networkCode/gateways/:gatewayMac", () => {
    describe("Using Admin Token", () => {
      it("should retrieve a specific gateway (200)", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${gatewayMac}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.macAddress || res.body.id).toBe(gatewayMac);
      });
    });
    describe("When Unauthorized", () => {
      it("should return 401", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${gatewayMac}`);
        expect(res.status).toBe(401);
      });
    });
    describe("When Not Found", () => {
      it("should return 404 for non-existent gateway", async () => {
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/FF:FF:FF:FF:FF:FF`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(404);
      });
    });
  });

  // --- 4. Test PATCH /networks/:networkCode/gateways/:gatewayMac (10 test)
  describe("PATCH /networks/:networkCode/gateways/:gatewayMac", () => {
    describe("Using Admin Token", () => {
      it("should update gateway information and return 204", async () => {
        const updatedGateway1 = {
          macAddress: "00:00:00:00:00:08",
          name: "Updated Gateway",
          description: "Updated Description"
        };
        const res = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateAdmin}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(updatedGateway1);
        expect(res.status).toBe(204);
      });
    });
    describe("Using Operator Token", () => {
      it("should update gateway information and return 204", async () => {
        const updatedGateway2 = {
          macAddress: "00:00:00:00:00:09",
          name: "Updated Gateway",
          description: "Updated Description"
        };
        const res = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateOperator}`)
          .set("Authorization", `Bearer ${operatorToken}`)
          .set("Content-Type", "application/json")
          .send(updatedGateway2);
        expect(res.status).toBe(204);
      });
    });
    describe("When Unauthorized", () => {
      it("should return 401", async () => {
        const res = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${gatewayMac}`)
          .send({ macAddress: "dummy" });
        expect(res.status).toBe(401);
      });
    });
    describe("Using Viewer Token", () => {
      it("should return 403, insufficient rights", async () => {
        const updatedGateway3 = {
          macAddress: "00:00:00:00:00:10",
          name: "Updated Gateway",
          description: "Updated Description"
        };
        const res = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateViewer}`)
          .set("Authorization", `Bearer ${viewerToken}`)
          .send(updatedGateway3);
        expect(res.status).toBe(403);
      });
    });
    describe("When Gateway Not Found", () => {
      it("should return 404 for non-existent gateway", async () => {
        const nonExistentGateway = {
          macAddress: "FF:FF:FF:FF:FF:FF",
          name: "Gateway Non Esistente",
          description: "Description Non Esistente"
        };
        const res = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${nonExistentGateway.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({
            oldGatewayMac: nonExistentGateway.macAddress,
            newGatewayMac: gatewayMacUpdateBase,
            name: nonExistentGateway.name,
            description: nonExistentGateway.description
          });
        expect(res.status).toBe(404);
      });
    });
    describe("When Network Not Found", () => {
      it("should return 404 for non-existent network", async () => {
        const updatedGateway4 = {
          macAddress: "00:00:00:00:00:11",
          name: "Updated Gateway",
          description: "Updated Description"
        };
        const res = await request(app)
          .patch(`/api/v1/networks/INVALID_NETWORK/gateways/${gatewayMacUpdateBase}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .set("Content-Type", "application/json")
          .send({
            oldGatewayMac: gatewayMacUpdateBase,
            newGatewayMac: updatedGateway4.macAddress,
            name: updatedGateway4.name,
            description: updatedGateway4.description
          });
        expect(res.status).toBe(404);
      });
    });
    describe("Conflict Cases", () => {
      it("should return 409 if a gateway with the same MAC already exists", async () => {
        const conflictingGatewayData = {
          macAddress: "00:00:00:00:FF:FF",
          name: "Conflicting Gateway",
          description: "Gateway created for conflict test"
        };
        const conflictRes = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(conflictingGatewayData);
        expect(conflictRes.status).toBe(201);
        const res = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateBase}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send({
            oldGatewayMac: gatewayMacUpdateBase,
            macAddress: conflictingGatewayData.macAddress,
            name: "Updated Gateway",
            description: "Updated Description"
          });
        expect(res.status).toBe(409);

        // Cleanup: elimina i gateway creati in questo test (se necessario)
        await request(app)
          .delete(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateAdmin}`)
          .set("Authorization", `Bearer ${adminToken}`);
        await request(app)
          .delete(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateBase}`)
          .set("Authorization", `Bearer ${adminToken}`);
        await request(app)
          .delete(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateOperator}`)
          .set("Authorization", `Bearer ${adminToken}`);
      });
    });
    describe("PATCH Nested Sensors", () => {
      it("should update a gateway while ignoring nestedSensors", async () => {
        const updatePayload = {
          macAddress: "AA:00:00:00:00:08",
          name: "Updated Gateway Without Nested Sensors",
          description: "Updated Description",
          nestedSensors: [
            {
              macAddress: "AA:BB:CC:DD:EE:FF",
              name: "Ignored Sensor 1",
              description: "This sensor update should be ignored"
            },
            {
              macAddress: "11:22:33:44:55:66",
              name: "Ignored Sensor 2",
              description: "This sensor update should be ignored as well"
            }
          ]
        };
        const res = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${gatewayMacUpdateAdmin}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(updatePayload);
        expect(res.status).toBe(204);

        const getRes = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${updatePayload.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body.macAddress).toBe(updatePayload.macAddress);
        expect(getRes.body.name).toBe(updatePayload.name);
        expect(getRes.body.description).toBe(updatePayload.description);
        expect(getRes.body.nestedSensors).toBeUndefined();
      });
    });
    describe("PATCH Update All Fields", () => {
      it("should update all gateway fields including the MAC address", async () => {
        const initialGateway = {
          macAddress: "00:00:00:00:00:77",
          name: "Initial Gateway",
          description: "Initial Description"
        };
        const createRes = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(initialGateway);
        expect(createRes.status).toBe(201);
        const updatePayload = {
          oldGatewayMac: initialGateway.macAddress,
          macAddress: "00:00:00:00:00:88",
          name: "Updated Gateway",
          description: "Updated Description",
          nestedSensors: [
            {
              macAddress: "AA:BB:CC:DD:EE:FF",
              name: "Ignored Sensor 1",
              description: "This sensor update should be ignored"
            }
          ]
        };
        const updateRes = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${initialGateway.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(updatePayload);
        expect(updateRes.status).toBe(204);
        const getRes = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${updatePayload.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body.macAddress).toBe(updatePayload.macAddress);
        expect(getRes.body.name).toBe(updatePayload.name);
        expect(getRes.body.description).toBe(updatePayload.description);
        expect(getRes.body.nestedSensors).toBeUndefined();
      });
    });
    describe("PATCH Same MAC Update", () => {
      it("should update fields successfully when the new MAC address is the same as the current one", async () => {
        const initialGateway = {
          macAddress: "00:00:00:00:00:AA",
          name: "Gateway X",
          description: "Initial description"
        };
        const createRes = await request(app)
          .post(`/api/v1/networks/${networkId}/gateways`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(initialGateway);
        expect(createRes.status).toBe(201);
        const updatePayload = {
          oldGatewayMac: initialGateway.macAddress,
          macAddress: initialGateway.macAddress, // stesso MAC
          name: "Updated Gateway X",
          description: "Updated description",
          nestedSensors: [
            {
              macAddress: "AA:BB:CC:DD:EE:FF",
              name: "Ignored Sensor",
              description: "This sensor update should be ignored"
            }
          ]
        };
        const updateRes = await request(app)
          .patch(`/api/v1/networks/${networkId}/gateways/${initialGateway.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`)
          .send(updatePayload);
        expect(updateRes.status).toBe(204);
        const getRes = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${initialGateway.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body.macAddress).toBe(initialGateway.macAddress);
        expect(getRes.body.name).toBe(updatePayload.name);
        expect(getRes.body.description).toBe(updatePayload.description);
        expect(getRes.body.nestedSensors).toBeUndefined();
      });
    });
  });

  // --- 5. Test DELETE /networks/:networkCode/gateways/:gatewayMac (5 test)
  describe("DELETE /networks/:networkCode/gateways/:gatewayMac", () => {
    describe("Using Admin Token", () => {
      it("should delete the gateway and return 204", async () => {
        const res = await request(app)
          .delete(`/api/v1/networks/${networkId}/gateways/${gatewayToDeleteAdmin}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(204);
      });
    });
    describe("Using Operator Token", () => {
      it("should delete the gateway and return 204", async () => {
        const res = await request(app)
          .delete(`/api/v1/networks/${networkId}/gateways/${gatewayToDeleteOperator}`)
          .set("Authorization", `Bearer ${operatorToken}`);
        expect(res.status).toBe(204);
      });
    });
    describe("When Unauthorized", () => {
      it("should return 401", async () => {
        const res = await request(app)
          .delete(`/api/v1/networks/${networkId}/gateways/${gatewayMac}`);
        expect(res.status).toBe(401);
      });
    });
    describe("Using Viewer Token", () => {
      it("should return 403 when trying to delete a gateway with insufficient rights", async () => {
        const res = await request(app)
          .delete(`/api/v1/networks/${networkId}/gateways/${gatewayMac}`)
          .set("Authorization", `Bearer ${viewerToken}`)
          .set("Content-Type", "application/json");
        expect(res.status).toBe(403);
      });
    });
    describe("When Not Found", () => {
      it("should return 404 when network or gateway not found", async () => {
        const gatewayNonEsistente = {
          macAddress: "FF:FF:FF:FF:5F:FF",
          name: "Gateway Non Esistente",
          description: "Gateway non creato"
        };
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${gatewayNonEsistente.macAddress}`)
          .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(404);
      });
    });
  });
});