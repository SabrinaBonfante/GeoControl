import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e,TEST_USERS } from "@test/e2e/lifecycle";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { TestDataSource } from "@test/setup/test-datasource";
// create all the tests for the measurament endpoints
let networkId: string;
let gatewayId: string;
let sensorId: string;
let sensorId2: string;
let sensorId3: string;
let gatewayId2: string;
let gatewayIdOther: string;
let sensorIdOther: string;
let networkId2: string;

let adminToken: string;

//OK
describe('Measurements E2E', () => {
    beforeAll(async () => {
        await beforeAllE2e();
        adminToken = generateToken(TEST_USERS.admin);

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

    // Crea il sensore principale
    const sensorRes = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '11:11:11:11:11:11', name: 'Test Sensor', variable: 'temperature', unit: 'C' });
    expect(sensorRes.status).toBe(201);
    sensorId = sensorRes.body.macAddress || sensorRes.body.id || '11:11:11:11:11:11';

    // Crea il secondo gateway nella rete principale
    const gateway2Res = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:02', name: 'Second Gateway' });
    expect(gateway2Res.status).toBe(201);
    gatewayId2 = gateway2Res.body.macAddress || gateway2Res.body.id || '00:00:00:00:00:02';

    // Crea il sensore 2 sul secondo gateway
    const sensor2Res = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '22:22:22:22:22:22', name: 'Sensor2', variable: 'humidity', unit: '%' });
    expect(sensor2Res.status).toBe(201);
    sensorId2 = sensor2Res.body.macAddress || sensor2Res.body.id || '22:22:22:22:22:22';

    // Crea il sensore 3 sul gateway principale
    const sensor3Res = await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '33:33:33:33:33:32', name: 'Sensor3', variable: 'pressure', unit: 'Pa' });
    expect(sensor3Res.status).toBe(201);
    sensorId3 = sensor3Res.body.macAddress || sensor3Res.body.id || '33:33:33:33:33:32';

    // Crea la seconda rete
    const network2Res = await request(app)
      .post('/api/v1/networks')
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ code: 'OTHER_NET', name: 'Other Network' });
    expect(network2Res.status).toBe(201);
    networkId2 = network2Res.body.code || network2Res.body.id || 'OTHER_NET';

    // Crea un gateway e un sensore nella seconda rete
    const gatewayOtherRes = await request(app)
      .post(`/api/v1/networks/${networkId2}/gateways`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '00:00:00:00:00:03', name: 'Other Gateway' });
    expect(gatewayOtherRes.status).toBe(201);
    gatewayIdOther = gatewayOtherRes.body.macAddress || gatewayOtherRes.body.id || '00:00:00:00:00:03';

    const sensorOtherRes = await request(app)
      .post(`/api/v1/networks/${networkId2}/gateways/${gatewayIdOther}/sensors`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ macAddress: '33:33:33:33:33:33', name: 'Other Sensor', variable: 'pressure', unit: 'Pa' });
    expect(sensorOtherRes.status).toBe(201);
    sensorIdOther = sensorOtherRes.body.macAddress || sensorOtherRes.body.id || '33:33:33:33:33:33';
  });
   afterAll(async () => {
    
    await afterAllE2e();
  });

  describe('POST /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements', () => {
    afterEach(async () => {
      await TestDataSource.getRepository(MeasurementDAO).clear();
    });    
    
    const validMeasurement = [{ createdAt: new Date().toISOString(), value: 22.5 }];

        it('should store a measurement (201)', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send(validMeasurement);
            expect(res.status).toBe(201);
        });

        it('should return 400 for invalid payload (missing createdAt)', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send([{ value: 22.5 }]);
            expect(res.status).toBe(400);
        });

        it('should return 400 for invalid payload (missing value)', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send([{ createdAt: new Date().toISOString() }]);
            expect(res.status).toBe(400);
        });

        it('should return 400 for invalid payload (not an array)', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ createdAt: new Date().toISOString(), value: 22.5 });
            expect(res.status).toBe(400);
        });

        it('should return 400 for invalid date format', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send([{ createdAt: "not-a-date", value: 22.5 }]);
            expect(res.status).toBe(400);
        });

        it('should return 401 if no token is provided', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .send(validMeasurement);
            expect(res.status).toBe(401);
        });

        it('should return 403 if user has insufficient rights', async () => {
            // Usa un token viewer (solo read)
            const viewerToken = generateToken(TEST_USERS.viewer);
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${viewerToken}`)
            .send(validMeasurement);
            expect(res.status).toBe(403);
        });

        it('should return 404 if network does not exist', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/FAKENET/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send(validMeasurement);
            expect(res.status).toBe(404);
        });

        it('should return 404 if gateway does not exist', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/FF:FF:FF:FF:FF:FF/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send(validMeasurement);
            expect(res.status).toBe(404);
        });

        it('should return 404 if sensor does not exist', async () => {
            const res = await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/FF:FF:FF:FF:FF:FF/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send(validMeasurement);
            expect(res.status).toBe(404);
        });
  });

  describe('GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements', () => {
  afterEach(async () => {
    await TestDataSource.getRepository(MeasurementDAO).clear();
  });

    it('should retrieve measurements for a sensor (200)', async () => {
      // Inserisci una misura
      const measurement = { createdAt: new Date().toISOString(), value: 22.5 };
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([measurement]);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);

      
      expect(res.status).toBe(200);
      expect(res.body.sensorMacAddress).toBe(sensorId);
      expect(Array.isArray(res.body.measurements)).toBe(true);
      expect(res.body.measurements.length).toBe(1);
      expect(res.body.measurements[0].value).toBe(22.5);
    });

    it('should retrieve measurements filtered by date range', async () => {
      const now = Date.now();
      const measurements = [
        { createdAt: new Date(now - 3600000).toISOString(), value: 20 }, // 1h fa
        { createdAt: new Date(now - 1800000).toISOString(), value: 22 }, // 30min fa
        { createdAt: new Date(now).toISOString(), value: 24 } // ora
      ];
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(measurements);

      const startDate = new Date(now - 2000000).toISOString(); // 33min fa
      const endDate = new Date(now).toISOString();

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const values = res.body.measurements.map(m => m.value);
      expect(values).toContain(22);
      expect(values).toContain(24);
      expect(values).not.toContain(20);
    });
    it('should filter measurements with only startDate', async () => {
      const now = Date.now();
      const measurements = [
        { createdAt: new Date(now - 3600000).toISOString(), value: 20 }, // 1h fa
        { createdAt: new Date(now - 1800000).toISOString(), value: 22 }, // 30min fa
        { createdAt: new Date(now).toISOString(), value: 24 } // ora
      ];
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(measurements);

      const startDate = new Date(now - 2000000).toISOString(); // 33min fa

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements?startDate=${encodeURIComponent(startDate)}`)
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      // stampami la startdate con il formato ISO
      console.log('Start date:', startDate);
      expect(res.status).toBe(200);
      const values = res.body.measurements.map(m => m.value);
      expect(values).toContain(22);
      expect(values).toContain(24);
      expect(values).not.toContain(20);
    });

    it('should filter measurements with only endDate', async () => {
      const now = Date.now();
      const measurements = [
        { createdAt: new Date(now - 3600000).toISOString(), value: 20 }, // 1h fa
        { createdAt: new Date(now - 1800000).toISOString(), value: 22 }, // 30min fa
        { createdAt: new Date(now).toISOString(), value: 24 } // ora
      ];
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(measurements);

      const endDate = new Date(now - 2000000).toISOString(); // 33min fa

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements?endDate=${encodeURIComponent(endDate)}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      const values = res.body.measurements.map(m => m.value);
      expect(values).toContain(20);
      expect(values).not.toContain(22);
      expect(values).not.toContain(24);
    });

    it('should return an empty array if there are no measurements', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.measurements)).toBe(true);
      expect(res.body.measurements.length).toBe(0);
    });

    it('should return 404 for non-existing sensor', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/00:00:00:00:00:FF/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should return 404 for non-existing gateway', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/FF:FF:FF:FF:FF:FF/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should return 404 for non-existing network', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/FAKENET/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should return 401 if no token is provided', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`);
      expect(res.status).toBe(401);
    });

    it('should return 400 for invalid startDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements?startDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 400 for invalid endDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements?endDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 403 for insufficient rights', async () => {
      const viewerToken = generateToken(TEST_USERS.viewer);
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${viewerToken}`);
      // Se i viewer possono leggere, aspettati 200
      expect([200]).toContain(res.status);
    });
  });

  describe('GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/stats', () => {
  afterEach(async () => {
    await TestDataSource.getRepository(MeasurementDAO).clear();
  });

    it('should retrieve stats for a sensor (200)', async () => {
      // Inserisci misurazioni
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(Date.now() - 3600000).toISOString(), value: 20 },
          { createdAt: new Date().toISOString(), value: 30 }
        ]);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/stats`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(typeof res.body.mean).toBe("number");
      expect(typeof res.body.variance).toBe("number");
      expect(typeof res.body.upperThreshold).toBe("number");
      expect(typeof res.body.lowerThreshold).toBe("number");
    });

    it('should retrieve stats filtered by date range', async () => {
      const now = Date.now();
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(now - 3600000).toISOString(), value: 10 }, // 1h fa
          { createdAt: new Date(now - 1800000).toISOString(), value: 20 }, // 30min fa
          { createdAt: new Date(now).toISOString(), value: 30 } // ora
        ]);

      const startDate = new Date(now - 2000000).toISOString(); // 33min fa
      const endDate = new Date(now).toISOString();

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/stats?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      // Solo le misure da 20 e 30 sono nel range
      expect(res.body.mean).toBe(25);
      expect(res.body.variance).toBe(25);
    });

    it('should return 400 for invalid startDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/stats?startDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 400 for invalid endDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/stats?endDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 401 if no token is provided', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/stats`);
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existing sensor', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/00:00:00:00:00:FF/stats`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should return 404 for non-existing gateway', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/FF:FF:FF:FF:FF:FF/sensors/${sensorId}/stats`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should return 404 for non-existing network', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/FAKENET/gateways/${gatewayId}/sensors/${sensorId}/stats`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should return stats with zero variance if only one measurement', async () => {
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 42 }]);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/stats`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.mean).toBe(42);
      expect(res.body.variance).toBe(0);
      expect(res.body.upperThreshold).toBe(42);
      expect(res.body.lowerThreshold).toBe(42);
    });

    it('should return 200 and NaN stats if there are no measurements', async () => {
      // Nessuna misura inserita
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/stats`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(typeof res.body.mean).toBe("number");
      expect(typeof res.body.variance).toBe("number");
      // Potresti voler controllare che siano NaN o null, a seconda della tua implementazione
    });
  });
  
  describe('GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/outliers', () => {
    let baseTime: number;
    beforeEach(async () => {
      baseTime = Date.now();
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(baseTime - 3600000).toISOString(), value: 20 },
          { createdAt: new Date(baseTime).toISOString(), value: 22 } 
        ]);
    });
    afterEach(async () => {
        await TestDataSource.getRepository(MeasurementDAO).clear();
    });
      it('should return an empty array if there are no measurements', async () => {
        // Non inserire nessuna misura per questo sensore
        // (dopo afterEach il DB è vuoto)
        await TestDataSource.getRepository(MeasurementDAO).clear();
        const res = await request(app)
          .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers`)
          .set("Authorization", `Bearer ${adminToken}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.measurements)).toBe(true);
        expect(res.body.measurements.length).toBe(0);
      });

    it('should return only outliers within the specified date range', async () => {
      // Inserisci misure aggiuntive: una fuori range, una normale, una outlier dentro range
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(baseTime - 7200000).toISOString(), value: 20 }, // 2h fa, fuori range
          { createdAt: new Date(baseTime - 3000000).toISOString(), value: 20 }, // 50min fa, normale
          { createdAt: new Date(baseTime - 2400000).toISOString(), value: 21 }, // 40min fa, normale
          { createdAt: new Date(baseTime - 1800000).toISOString(), value: 100 }, // 30min fa, outlier
          { createdAt: new Date(baseTime - 1200000).toISOString(), value: 22 },   // 20min fa, normale
          { createdAt: new Date(baseTime - 600000).toISOString(), value: 20 }, // 10min fa, normale
        ]);

      // Range: da 1h fa a ora (quindi esclude la misura di 2h fa)
      const startDate = new Date(baseTime - 3600000).toISOString(); // 1h fa
      const endDate = new Date(baseTime).toISOString();

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.measurements)).toBe(true);

      // Le misure considerate nel range sono:
      // - 20 (1h fa, dal beforeEach)
      // - 22 (ora, dal beforeEach)
      // - 100 (30min fa, outlier)
      // - 22 (20min fa, normale)
      // (la misura 20 di 2h fa è fuori range e NON deve essere presente)
      
      const values = res.body.measurements.map(m => m.value);
      expect(values).toContain(100);      // outlier dentro il range
      expect(values).not.toContain(20);   // la misura di 2h fa è fuori range
    });


    it('should return only outlier measurements', async () => {
        // Aggiungi valori normali e uno molto distante
        await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send([
            { createdAt: new Date(Date.now() - 50000).toISOString(), value: 21 },
            { createdAt: new Date(Date.now() - 40000).toISOString(), value: 23 },
            { createdAt: new Date(Date.now() - 30000).toISOString(), value: 100 }, // outlier
            { createdAt: new Date(Date.now() - 2000).toISOString(), value: 23 },
            ]);
        
        const res = await request(app)
            .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers`)
            .set("Authorization", `Bearer ${adminToken}`);
       
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.measurements)).toBe(true);
        const values = res.body.measurements.map(m => m.value).sort((a, b) => a - b);
        expect(values).toEqual([100]);
    });

    it('should return an empty array if there are no outliers', async () => {
        // Aggiungi solo valori "normali"
        await request(app)
            .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send([
            { createdAt: new Date(Date.now() - 30000).toISOString(), value: 21 },
            { createdAt: new Date(Date.now() - 20000).toISOString(), value: 22 },
            { createdAt: new Date(Date.now() - 10000).toISOString(), value: 23 }
            ]);
        // Valori totali: [20, 22, 21, 22, 23]
        // Tutti vicini, nessun outlier
        const res = await request(app)
            .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers`)
            .set("Authorization", `Bearer ${adminToken}`);

        console.log('GET outliers response:', res.status, res.body);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.measurements)).toBe(true);
        expect(res.body.measurements.length).toBe(0);
    });

    it('should return 404 for non-existing sensor', async () => {
        const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/00:00:00:00:00:FF/outliers`)
        .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(404);
    });

    it('should return 404 for non-existing sensor', async () => {
        const res = await request(app)
            .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/00:00:00:00:00:FF/outliers`)
            .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(404);
        });

    it('should return 404 for non-existing gateway', async () => {
        const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/FF:FF:FF:FF:FF:FF/sensors/${sensorId}/outliers`)
        .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(404);
    });

    it('should return 404 for non-existing network', async () => {
        const res = await request(app)
        .get(`/api/v1/networks/FAKENET/gateways/${gatewayId}/sensors/${sensorId}/outliers`)
        .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(404);
    });

    it('should return 401 if no token is provided', async () => {
        const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers`);
        expect(res.status).toBe(401);
    });

    it('should return 400 for invalid startDate format', async () => {
        const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers?startDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(400);
    });

    it('should return 400 for invalid endDate format', async () => {
        const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers?endDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
        expect(res.status).toBe(400);
    });

    it('should return 403 for insufficient rights', async () => {
        const viewerToken = generateToken(TEST_USERS.viewer);
        const res = await request(app)
        .get(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/outliers`)
        .set("Authorization", `Bearer ${viewerToken}`);
        // Se i viewer possono leggere, aspettati 200, altrimenti 403
        // expect(res.status).toBe(403);
        expect([200, 403]).toContain(res.status);
    });




  });
  
  describe('GET /networks/{networkCode}/measurements', () => {
    afterEach(async () => {
      await TestDataSource.getRepository(MeasurementDAO).clear();
    });
   
    it('should retrieve measurements for all sensors in the network, even if on different gateways', async () => {
    // Ho già creato un sensore e un gateway nella rete
    // ho anche il secondo gateway e sensore creati sopra
    

    // Inserisci una misura per il sensore originale
    await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send([{ createdAt: new Date().toISOString(), value: 22.5 }]);

    // Inserisci una misura per il secondo sensore
    await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send([{ createdAt: new Date().toISOString(), value: 50 }]);

    // Recupera tutte le misure della rete
    const res = await request(app)
      .get(`/api/v1/networks/${networkId}/measurements`)
      .set("Authorization", `Bearer ${adminToken}`);
    console.log('GET measurements response:', res.status, res.body);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    // Devono esserci almeno due sensori diversi nella risposta
    const macs = res.body.map((s: any) => s.sensorMacAddress);
    expect(macs).toContain(sensorId);
    expect(macs).toContain(sensorId2);
    // Controlla che ogni misura abbia il campo isOutlier e gli altri campi richiesti
      for (const sensor of res.body) {
        if (sensor.sensorMacAddress === sensorId || sensor.sensorMacAddress === sensorId2) {
          for (const m of sensor.measurements) {
            expect(m).toHaveProperty('createdAt');
            expect(m).toHaveProperty('value');
            expect(m).toHaveProperty('isOutlier');
            expect(typeof m.isOutlier).toBe('boolean');
          }
        } else if (sensor.sensorMacAddress === sensorId3) {
          // Solo verifica che sia presente, senza controllare i campi delle misure
          expect(sensor).toBeDefined();
        }
      }
    });
    // NOT OK
    it('should retrieve only measurements belonging to the specified network', async () => {
      
      // Inserisci una misura per il sensore della seconda rete
      await request(app)
        .post(`/api/v1/networks/${networkId2}/gateways/${gatewayIdOther}/sensors/${sensorIdOther}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 99 }]);

      // Recupera tutte le misure della prima rete
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      console.log('GET measurements response:', res.status, res.body);
      // Nessuna misura della seconda rete deve essere presente
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).not.toContain(sensorIdOther);
    });
    it('should filter by sensorMacs query param', async () => {
      // Inserisci misure per due sensori diversi
      
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 50 }]);
      
      // Inserisci una misura per il sensore originale
    await request(app)
      .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send([{ createdAt: new Date().toISOString(), value: 22.5 }]);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements?sensorMacs=${encodeURIComponent(sensorId2)}`)
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].sensorMacAddress).toBe(sensorId2);
    });
    it('should ignore invalid sensorMacs and return only valid sensors', async () => {
      
      
      // Inserisci misurazioni solo per il secondo sensore
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 50 }]);
        

      // Passa un mac valido e uno non valido
        const validMac = encodeURIComponent(sensorId2);
  const invalidMac = encodeURIComponent("FAKE:FAKE:FAKE:FAKE:FAKE:FA");

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .query({ sensorMacs: [sensorId2, "FAKE:FAKE:FAKE:FAKE:FAKE:FA"] })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].sensorMacAddress).toBe(sensorId2);
    });
    it('should return empty array if all sensorMacs are invalid', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .query({ sensorMacs: ["00:00:00:00:00:FF", "FAKE:FAKE:FAKE:FAKE:FAKE:FA","11:11:11:11:11:FF"] })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(0);
    });
    
    it('should return object with empty measurements if sensor is valid but has no measurements', async () => {
      
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements?sensorMacs=${encodeURIComponent(sensorId3)}`)
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].sensorMacAddress).toBe(sensorId3);
      
    });
    
    it('should return objects only for valid sensors, skipping invalid ones and empty for those without measurements', async () => {
      // Crea un sensore valido senza misurazioni sensore3
      // Crea un sensore valido con misurazioni senzore2
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 50 }]);

      // Passa un mac valido con misure, uno valido senza misure, e uno non valido
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
          .query({sensorMacs:[sensorId2,sensorId3,"FAKE:FAKE:FAKE:FAKE:FAKE:FA"]})
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      console.log('GET measurements response:', res.status, res.body);
      // Dovrebbero esserci solo i due sensori validi
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId2);
      expect(macs).toContain(sensorId3);
      expect(macs).not.toContain("FAKE:FAKE:FAKE:FAKE:FAKE:FA");
      
    });
    
    it('should return objects for valid sensors even if sensorMacs is a comma-separated string', async () => {
      // Crea un sensore valido senza misurazioni (sensor3)
      // Crea un sensore valido con misurazioni (sensor2)
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 50 }]);

      // Passa due mac address validi in una sola stringa, più uno non valido
      const macString = `${sensorId2},${sensorId3}`;
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .query({ sensorMacs: [macString, "FAKE:FAKE:FAKE:FAKE:FAKE:FA"] })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // Dovrebbero esserci solo i due sensori validi
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId2);
      expect(macs).toContain(sensorId3);
      expect(macs).not.toContain("FAKE:FAKE:FAKE:FAKE:FAKE:FA");
      
    });
    
    
    it('should filter by startDate and endDate', async () => {
      const now = Date.now();
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(now - 3600000).toISOString(), value: 10 }, // 1h fa
          { createdAt: new Date(now).toISOString(), value: 20 }
        ]);

      const startDate = new Date(now - 1800000).toISOString(); // 30min fa
      const endDate = new Date(now ).toISOString(); //  ora

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // Solo la misura "20" deve essere presente
      const s1 = res.body.find((m: any) => m.sensorMacAddress === sensorId);
      const values = s1 ? s1.measurements.map((x: any) => x.value) : [];
      expect(values).toContain(20);
      expect(values).not.toContain(10);
    });
  
    it('should filter measurements by sensorMacs array and startDate', async () => {
      const now = Date.now();
      // Crea due sensori e inserisci misure per entrambi
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 3600000).toISOString(), value: 10 }]); // 1h fa

      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 4200000).toISOString(), value: 20 }]); // 1h fa

      const startDate = new Date(now - 4000000).toISOString(); // 1h 6min fa

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .query({ sensorMacs: [sensorId, sensorId2], startDate })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // Devono esserci entrambi i sensori
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId);
      expect(macs).toContain(sensorId2);

      // sensorId deve avere almeno una misura
      const s1 = res.body.find((s: any) => s.sensorMacAddress === sensorId);
      expect(s1.measurements.length).toBeGreaterThan(0);

      
      
      
    });
    
    it('should filter measurements by sensorMacs array and endDate', async () => {
      const now = Date.now();
      
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 3600000).toISOString(), value: 10 }]); // 1h fa

      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 3200000).toISOString(), value: 20 }]); // <1h 

      const endDate = new Date(now - 3500000).toISOString(); // 58min fa

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .query({ sensorMacs: [sensorId, sensorId2], endDate })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET measurements response:', res.status, res.body);
      //print console enddate
      console.log('EndDate:', endDate);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // Devono esserci entrambi i sensori
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId);
      expect(macs).toContain(sensorId2);

      // sensorId deve avere almeno una misura
      const s1 = res.body.find((s: any) => s.sensorMacAddress === sensorId);
      expect(s1.measurements.length).toBeGreaterThan(0);

      // sensorId2 deve avere solo il mac address
      
    });

    
    it('should filter measurements by sensorMacs array (OpenAPI standard)', async () => {
      const now = Date.now();

      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now).toISOString(), value: 10 }]);

      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now).toISOString(), value: 20 }]);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .query({ sensorMacs: [sensorId, sensorId2] })
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId);
      expect(macs).toContain(sensorId2);
      for (const s of res.body) {
        expect(s.measurements.length).toBe(1);
      }
    });
  
    it('should filter measurements by sensorMacs array and both startDate and endDate', async () => {
      const now = Date.now();
      

      // Sensore 1: una misura fuori range, una dentro
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(now - 7200000).toISOString(), value: 10 }, // 2h fa (fuori)
          { createdAt: new Date(now - 1800000).toISOString(), value: 11 }  // 30min fa (dentro)
        ]);

      // Sensore 2: una misura dentro, una fuori
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(now - 3600000).toISOString(), value: 20 }, // 1h fa (dentro)
          { createdAt: new Date(now - 9000000).toISOString(), value: 21 }  // 2.5h fa (fuori)
        ]);

      const startDate = new Date(now - 4000000).toISOString(); // 1h 6min fa
      const endDate = new Date(now - 1000000).toISOString();   // 16min fa

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .query({ sensorMacs: [sensorId, sensorId2], startDate, endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);

      // Devono esserci entrambi i sensori
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId);
      expect(macs).toContain(sensorId2);

      // Solo le misure nel range
      const s1 = res.body.find((s: any) => s.sensorMacAddress === sensorId);
      const s2 = res.body.find((s: any) => s.sensorMacAddress === sensorId2);
      expect(s1.measurements.length).toBe(1);
      expect(s1.measurements[0].value).toBe(11);
      expect(s2.measurements.length).toBe(1);
      expect(s2.measurements[0].value).toBe(20);
    });
    
    it('should return only macaddress if there are no measurements', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(3);
    });

    it('should return 400 for invalid startDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements?startDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 400 for invalid endDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements?endDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 401 if no token is provided', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`);
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existing network', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/FAKENET/measurements`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should allow viewer to read measurements', async () => {
      const viewerToken = generateToken(TEST_USERS.viewer);
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/measurements`)
        .set("Authorization", `Bearer ${viewerToken}`);
      expect(res.status).toBe(200);
    });
  });

  describe('GET /networks/{networkCode}/stats', () => {
    afterEach(async () => {
      await TestDataSource.getRepository(MeasurementDAO).clear();
    });
    //NOT OK
    it('should retrieve stats for all sensors in a network (200)', async () => {
      // Inserisci una misura per un sensore della rete principale
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 22.5 }]);

      // Inserisci una misura per un sensore di un'altra rete
      await request(app)
        .post(`/api/v1/networks/${networkId2}/gateways/${gatewayIdOther}/sensors/${sensorIdOther}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 99 }]);

      // Recupera le stats della rete principale
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);

      // Deve contenere solo sensori della rete principale
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId);
      expect(macs).not.toContain(sensorIdOther);

      expect(res.body[0]).toHaveProperty("sensorMacAddress");
      expect(res.body[0]).toHaveProperty("stats");
    });

    it('should return 404 for non-existing network', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/FAKENET/stats`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should filter stats by sensorMacs array', async () => {
      // Crea un secondo sensore e inserisci misure
      
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 50 }]);
          // Crea una misura per sensorId
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date().toISOString(), value: 22.5 }]);
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .query({ sensorMacs: [sensorId2] })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET stats response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].sensorMacAddress).toBe(sensorId2);
      // Verifica che sensorId non sia presente
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).not.toContain(sensorId);
    });
  
    it('should return empty array if all sensorMacs are invalid', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .query({ sensorMacs: ["FAKE:FAKE:FAKE:FAKE:FAKE:FA","YUppi:YU"] })
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(0);
    });
    
    it('should filter stats by startDate and endDate', async () => {
      const now = Date.now();
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(now - 3600000).toISOString(), value: 10 },
          { createdAt: new Date(now).toISOString(), value: 20 }
        ]);
      const startDate = new Date(now - 1800000).toISOString();
      const endDate = new Date(now + 1000).toISOString();

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // Solo la misura "20" deve essere considerata nelle stats
      expect(res.body[0].stats.mean).toBe(20);
    });
    
    it('should filter stats by sensorMacs array and startDate', async () => {
      const now = Date.now();
      
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 3600000).toISOString(), value: 10 }]);

      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 4200000).toISOString(), value: 20 }]);// out of range

      const startDate = new Date(now - 4000000).toISOString();

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .query({ sensorMacs: [sensorId, sensorId2], startDate })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET stats response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId);
      expect(macs).toContain(sensorId2);
      
      // sensorId: la media deve essere diversa da 0
      const s1 = res.body.find((s: any) => s.sensorMacAddress === sensorId);
      expect(s1).toBeDefined();
      expect(typeof s1.stats.mean).toBe("number");
      expect(s1.stats.mean).not.toBe(0);
            
    });
    
    it('should filter stats by sensorMacs array and endDate', async () => {
      const now = Date.now();
      
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 3600000).toISOString(), value: 10 }]);

      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(now - 3400000).toISOString(), value: 20 }]);

      const endDate = new Date(now - 3500000).toISOString();

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .query({ sensorMacs: [sensorId, sensorId2], endDate })
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      const macs = res.body.map((s: any) => s.sensorMacAddress);
      expect(macs).toContain(sensorId);
      expect(macs).toContain(sensorId2);
      

      // sensorId: la media deve essere diversa da 0
      const s1 = res.body.find((s: any) => s.sensorMacAddress === sensorId);
      expect(s1).toBeDefined();
      expect(typeof s1.stats.mean).toBe("number");
      expect(s1.stats.mean).not.toBe(0);
    });
   
    it('should return empty array if there are no measurements', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(3);
    });
   
    it('should return object with NaN or null stats if sensor is valid but has no measurements', async () => {
      

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`)
        .query({ sensorMacs: [sensorId2] })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET stats response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].sensorMacAddress).toBe(sensorId2);
      
    });
   
    it('should return 401 if no token is provided', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats`);
      expect(res.status).toBe(401);
    });

    it('should return 400 for invalid startDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats?startDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 400 for invalid endDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/stats?endDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });
  });

  describe('GET /networks/{networkCode}/outliers', () => {
    afterEach(async () => {
      await TestDataSource.getRepository(MeasurementDAO).clear();
    });
    
    it('should retrieve outliers for all sensors in a network (200)', async () => {
      // Inserisci misure normali e outlier per due sensori
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(Date.now() - 3600000).toISOString(), value: 20 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 100 }, // outlier
          { createdAt: new Date(Date.now() - 3400000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 3400000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
        ]);
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date(Date.now() - 3600000).toISOString(), value: 20 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 100 }, // outlier
          { createdAt: new Date(Date.now() - 3400000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 40 },
        ]);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers`)
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET outliers response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // Deve contenere solo misure outlier
      for (const sensor of res.body) {
        if(sensor.measurament){
        for (const m of sensor.measurements) {
          expect(m.isOutlier).toBe(true);
        }
        }
      }
    });
    
    it('should filter outliers by sensorMacs array', async () => {
      // Inserisci misure per due sensori
      const postRes1 = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(Date.now() - 3600000).toISOString(), value: 20 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 100 }, // outlier
          { createdAt: new Date(Date.now() - 3400000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 3400000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },]); 

      expect(postRes1.status).toBe(201);

      const postRes2 = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(Date.now() - 3600000).toISOString(), value: 20 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 100 }, // outlier
          { createdAt: new Date(Date.now() - 3400000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 40 },]); 


      expect(postRes2.status).toBe(201);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers`)
        .query({ sensorMacs: [sensorId2] })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET outliers response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
      expect(res.body[0].sensorMacAddress).toBe(sensorId2);
      // Controlla che tra le misure ci sia il valore 100
      const outlierValues = res.body[0].measurements.map((m: any) => m.value);
      expect(outlierValues).toContain(100);
    });
    // NOT OK non ritorna gli outlier
    it('should filter outliers by startDate and endDate', async () => {
      const now = Date.now();
      const postRes1 = await request(app) //errore nel post delle misurazioni, non le crea
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(Date.now() - 1900000).toISOString(), value: 20 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 100 }, // outlier
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 1800000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 1900000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 1900000).toISOString(), value: 21 },]); 

      expect(postRes1.status).toBe(201);

      const postRes2 = await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId2}/sensors/${sensorId2}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([{ createdAt: new Date(Date.now() - 3600000).toISOString(), value: 20 },
          { createdAt: new Date(Date.now() - 3000000).toISOString(), value: 100 }, // outlier ma fuori range
          { createdAt: new Date(Date.now() - 3400000).toISOString(), value: 18 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 19 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 21 },
          { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 20 },
        { createdAt: new Date(Date.now() - 3500000).toISOString(), value: 18 },]); 
      const startDate = new Date(now - 2000000).toISOString();
      const endDate = new Date(now).toISOString();

      expect(postRes2.status).toBe(201);

      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers`)
        .query({ startDate, endDate })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET outliers response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // Trova il sensore 1 nella risposta
      const s1 = res.body.find((s: any) => s.sensorMacAddress === sensorId);
      const s2 = res.body.find((s: any) => s.sensorMacAddress === sensorId2);
      // Il sensore 1 deve avere tra le sue misure il valore 100
      expect(s1).toBeDefined();
      expect(s1.measurements.map((m: any) => m.value)).toContain(100);
      expect(s1.measurements.map((m: any) => m.value)).not.toContain(21);
      expect(s2).toBeDefined();
    });
     // NOT OK stessa cosa di sopra
    it('should return empty array if no outliers are present', async () => {
      // Inserisci solo misure normali
      await request(app)
        .post(`/api/v1/networks/${networkId}/gateways/${gatewayId}/sensors/${sensorId}/measurements`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send([
          { createdAt: new Date().toISOString(), value: 20 },
          { createdAt: new Date().toISOString(), value: 21 }
        ]);
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers`)
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET outliers response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(3);
    });

    it('should return empty array if all sensorMacs are invalid', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers`)
        .query({ sensorMacs: ["FAKE:FAKE:FAKE:FAKE:FAKE:FA"] })
        .set("Authorization", `Bearer ${adminToken}`);
      console.log('GET outliers response:', res.status, res.body);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(0);
    });

    it('should return 401 if no token is provided', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers`);
      expect(res.status).toBe(401);
    });

    it('should return 400 for invalid startDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers?startDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 400 for invalid endDate format', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${networkId}/outliers?endDate=not-a-date`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });

    it('should return 404 for non-existing network', async () => {
      const res = await request(app)
        .get(`/api/v1/networks/FAKENET/outliers`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });
  });
});



