import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

let adminToken: string;
let operatorToken: string;
let viewerToken: string;
let networkId: string;
let gatewayId: string;
let sensorMac: string;
let sensorMac2: string;

describe('Sensors E2E', () => {
  beforeAll(async () => {
    await beforeAllE2e();

    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
    
    // Crea la rete principale
    const networkRes = await request(app)
      .post('/api/v1/networks')
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ code: 'TESTNET', name: 'Test Network' });
    expect(networkRes.status).toBe(201);
    networkId = networkRes.body.code || networkRes.body.id || 'TESTNET';

    // Crea il gateway principale
    const gatewayRes = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:01', name: 'Test Gateway' });
    expect(gatewayRes.status).toBe(201);
    gatewayId = gatewayRes.body.macAddress || gatewayRes.body.id || '00:00:00:00:00:01';

    // Crea un primo sensore 
    const sensorRes = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        macAddress: 'AA:BB:CC:DD:EE:FF',
        name: "Sensor principale",
        description: "Sensor di test",
        variable: "temperature",
        unit: "Celsius"
      });
    expect(sensorRes.status).toBe(201);
    sensorMac = sensorRes.body.macAddress || sensorRes.body.id || 'AA:BB:CC:DD:EE:FF';

    // Crea un secondo sensore 
    const sensorRes2 = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        macAddress: 'YY:ZZ:YY:ZZ:YY:ZZ',
        name: "Sensor secondario",
        description: "Sensor di test2",
        variable: "temperature",
        unit: "Celsius"
      });
    expect(sensorRes2.status).toBe(201);
    sensorMac2 = sensorRes2.body.macAddress || sensorRes2.body.id || 'YY:ZZ:YY:ZZ:YY:ZZ';
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("GET /networks/:networkCode/gateways/:gatewayMac/sensors (e2e)", () => {
    it("get all sensors for a gateway with admin role", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);

      const macAddresses = res.body.map((s: any) => s.macAddress).sort();
      const names = res.body.map((s: any) => s.name).sort();

      expect(macAddresses).toEqual(['AA:BB:CC:DD:EE:FF', 'YY:ZZ:YY:ZZ:YY:ZZ'].sort());
      expect(names).toEqual(['Sensor principale', 'Sensor secondario'].sort());

    });

    it("get all sensors for a gateway with viewer role", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("get all sensors for a gateway with operator role", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("get all sensors for a gateway for unauthenticated requests", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)

      expect(res.status).toBe(401);
    });

    it("get all sensors for a gateway with invalid network code", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/INVALID_NETWORK/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });

    it("get all sensors for a gateway with invalid gateway mac", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/INVALID_GATEWAY/sensors`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe("POST /networks/:networkCode/gateways/:gatewayMac/sensors (e2e)", () => {
    it("create a new sensor for a gateway with admin role", async () => {
      const newSensor = {
        macAddress: "FF:EE:DD:CC:BB:AA",
        name: "Test Sensor",
        description: "Sensor di prova",
        variable: "humidity",
        unit: "Percentage"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expect(res.status).toBe(201);
    });

    it("create a new sensor for a gateway with operator role", async () => {
      const newSensorOperator = {
        macAddress: "CC:CC:CC:CC:CC:CC",
        name: "Test Sensor2",
        description: "Sensor di prova",
        variable: "humidity",
        unit: "Percentage"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(newSensorOperator);

      expect(res.status).toBe(201);
    });

    it("create a new sensor for a gateway with viewer role", async () => {
      const newSensorViewer = {
        macAddress: "BB:BB:BB:BB:BB:BB",
        name: "Test Sensor3",
        description: "Sensor di prova",
        variable: "humidity",
        unit: "Percentage"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(newSensorViewer);

      expect(res.status).toBe(403);
    });

    it("create a new sensor for a gateway with invalid network code", async () => {
      const newSensor = {
        macAddress: "FF:EE:DD:CC:BB:AA",
        name: "Test Sensor",
        description: "Sensor di prova",
        variable: "humidity",
        unit: "Percentage"
      };

      const res = await request(app)
        .post(`/api/v1/networks/INVALID_NETWORK/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expect(res.status).toBe(404);
    });

    it("create a new sensor for a gateway with invalid gateway mac", async () => {
      const newSensor = {
        macAddress: "FF:EE:DD:CC:BB:AA",
        name: "Test Sensor",
        description: "Sensor di prova",
        variable: "humidity",
        unit: "Percentage"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/INVALID_GATEWAY/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expect(res.status).toBe(404);
    });

    it("create a new sensor for a gateway with missing fields", async () => {
      const newSensor = {
        name: "Missing MAC Address"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expect(res.status).toBe(400);
    });

    it("create a new sensor with duplicate MAC address", async () => {
      const newSensor = {
        macAddress: sensorMac,
        name: "Duplicate Sensor",
        description: "Sensor di prova",
        variable: "humidity",
        unit: "Percentage"
      };

      const res = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newSensor);

      expect(res.status).toBe(409);
    });
  });

  describe("GET /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac (e2e)", () => {
    it("get a specific sensor with admin role", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe(sensorMac);
    });

    it("get a specific sensor with operator role", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe(sensorMac);
    });

    it("get a specific sensor with viewer role", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.macAddress).toBe(sensorMac);
    });

    it("get a specific sensor for unauthenticated requests", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)

      expect(res.status).toBe(401);
    });

    it("get a specific sensor with invalid network code", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/INVALID_NETWORK/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });

    it("get a specific sensor with invalid gateway mac", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/INVALID_GATEWAY/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });


  });

  describe("PATCH /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac (e2e)", () => {
    it("update a sensor with admin role", async () => {
      const updatedSensor = {
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updatedSensor);

      expect(res.status).toBe(204);
    });

    it("update a sensor with operator role", async () => {
      const updatedSensor = {
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(updatedSensor);

      expect(res.status).toBe(204);
    });

    it("update a sensor with viewer role", async () => {
      const updatedSensor = {
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send(updatedSensor);

      expect(res.status).toBe(403);
    });

    it("update a sensor for unauthenticated requests", async () => {
      const updatedSensor = {
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .send(updatedSensor);

      expect(res.status).toBe(401);
    });

    it("update a sensor with invalid network code", async () => {
      const updatedSensor = {
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/INVALID_NETWORK/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)   
        .send(updatedSensor);

      expect(res.status).toBe(404);
    });  

    it("update a sensor with invalid gateway mac", async () => {
      const updatedSensor = {
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${networkId}/gateways/INVALID_GATEWAY/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)   
        .send(updatedSensor);

      expect(res.status).toBe(404);
    });

    it("update a sensor with invalid sensor mac", async () => {
      const updatedSensor = {
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/INVALID_SENSOR`)
        .set("Authorization", `Bearer ${adminToken}`)   
        .send(updatedSensor);

      expect(res.status).toBe(404);
    });

    it("update a sensor with sensor mac address already in use", async () => {
      const updatedSensor = {
        macAddress: sensorMac2,
        name: "Updated Sensor Name",
        description: "Aggiornamento test"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`)   
        .send(updatedSensor);

      expect(res.status).toBe(409);
    });

  });

  describe("DELETE /networks/:networkCode/gateways/:gatewayMac/sensors/:sensorMac (e2e)", () => {
    it("delete a sensor with admin role", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it("delete a sensor with operator role", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac2}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(204);
    });

    it("delete a sensor with viewer role", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac2}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });

    it("delete a sensor for unauthenticated requests", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorMac2}`)

      expect(res.status).toBe(401);
    });

    it("delete a sensor with invalid network code", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/INVALID_NETWORK/gateways/${gatewayId}/sensors/${sensorMac2}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });

    it("delete a sensor with invalid gateway mac", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${networkId}/gateways/INVALID_GATEWAY/sensors/${sensorMac2}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });

    it("delete a sensor with invalid sensor mac", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/INVALID_SENSOR`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});
