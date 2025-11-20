import { MeasurementRepository } from "@repositories/MeasurementRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NotFoundError } from "@models/errors/NotFoundError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(MeasurementDAO).clear();
  await TestDataSource.getRepository(SensorDAO).clear();
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("MeasurementRepository: SQLite in-memory", () => {
  const repo = new MeasurementRepository();

  // Helper to create a valid network/gateway/sensor hierarchy
  async function createHierarchy() {
    const networkRepo = TestDataSource.getRepository(NetworkDAO);
    const gatewayRepo = TestDataSource.getRepository(GatewayDAO);
    const sensorRepo = TestDataSource.getRepository(SensorDAO);

    const network = networkRepo.create({ code: "NET1", name: "Test Network" });
    await networkRepo.save(network);

    const gateway = gatewayRepo.create({
      macAddress: "GW1",
      name: "Gateway 1",
      network: network
    });
    await gatewayRepo.save(gateway);

    const sensor = sensorRepo.create({
      macAddress: "SENS1",
      name: "Sensor 1",
      gatewayMacAddress: "GW1",
      gateway: gateway
    });
    await sensorRepo.save(sensor);

    return { network, gateway, sensor };
  }

  it("create measurement", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    const createdAt = "2025-02-18T16:00:00Z";
    const value = 21.85;
    const isOutlier = false;

    const measurement = await repo.create(
      network.code,
      gateway.macAddress,
      sensor.macAddress,
      createdAt,
      value,
      isOutlier
    );

    expect(measurement.sensorMacAddress).toBe(sensor.macAddress);
    expect(measurement.value).toBe(value);
    expect(measurement.isOutlier).toBe(isOutlier);
    expect(measurement.createdAt).toEqual(new Date(createdAt));
  });

  it("create measurement: network not found", async () => {
    await expect(
      repo.create("NONET", "GW1", "SENS1", "2025-02-18T16:00:00Z", 1, false)
    ).rejects.toThrow(NotFoundError);
  });

  it("create measurement: gateway not found", async () => {
    const { network } = await createHierarchy();
    await expect(
      repo.create(network.code, "FAKEGW", "SENS1", "2025-02-18T16:00:00Z", 1, false)
    ).rejects.toThrow(NotFoundError);
  });

  it("create measurement: sensor not found", async () => {
    const { network, gateway } = await createHierarchy();
    await expect(
      repo.create(network.code, gateway.macAddress, "FAKESENS", "2025-02-18T16:00:00Z", 1, false)
    ).rejects.toThrow(NotFoundError);
  });

  it("findBySensorMac returns measurements", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T17:00:00Z", 20, false);

    const measurements = await repo.findBySensorMac(sensor.macAddress, network.code, gateway.macAddress);
    expect(measurements).toHaveLength(2);
    expect(measurements[0].sensorMacAddress).toBe(sensor.macAddress);
  });

  it("findBySensorMac: not found", async () => {
    const { network, gateway } = await createHierarchy();
    await expect(
      repo.findBySensorMac("FAKESENS", network.code, gateway.macAddress)
    ).rejects.toThrow(NotFoundError);
  });

  it("getMeasurementsWithStatsBySensorMac returns stats and measurements", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T17:00:00Z", 20, false);

    const result = await repo.getMeasurementsWithStatsBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress
    );
    expect(result.sensorMacAddress).toBe(sensor.macAddress);
    expect(result.measurements.length).toBe(2);
    expect(result.stats).toHaveProperty("mean");
    expect(result.stats).toHaveProperty("variance");
    expect(result.stats).toHaveProperty("upperThreshold");
    expect(result.stats).toHaveProperty("lowerThreshold");
  });

  it("getStatsBySensorMac returns only stats", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T17:00:00Z", 20, false);

    const result = await repo.getStatsBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress
    );
    expect(result.sensorMacAddress).toBe(sensor.macAddress);
    expect(result.stats).toHaveProperty("mean");
    expect(result.stats).toHaveProperty("variance");
    expect(result.stats).toHaveProperty("upperThreshold");
    expect(result.stats).toHaveProperty("lowerThreshold");
    expect(result).not.toHaveProperty("measurements");
  });

  it("getOutliersBySensorMac returns only outliers", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T17:00:00Z", 100, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);

    const outliers = await repo.getOutliersBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress
    );
    expect(Array.isArray(outliers)).toBe(true);
    expect(outliers.some(m => m.value === 100)).toBe(true);
    expect(outliers.every(m => m.isOutlier)).toBe(true);
  });

  it("findByNetworkCode returns all measurements for a network", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);

    const measurements = await repo.findByNetworkCode(network.code);
    expect(measurements.length).toBeGreaterThan(0);
    expect(measurements[0].sensorMacAddress).toBe(sensor.macAddress);
  });

  it("getMeasurementsWithStatsByNetworkCode returns stats for all sensors", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);

    const result = await repo.getMeasurementsWithStatsByNetworkCode(network.code);
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty("sensorMacAddress");
    expect(result[0]).toHaveProperty("stats");
    expect(result[0]).toHaveProperty("measurements");
  });

  it("getStatsByNetworkCode returns only stats for all sensors", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);

    const result = await repo.getStatsByNetworkCode(network.code);
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty("sensorMacAddress");
    expect(result[0]).toHaveProperty("stats");
    expect(result[0]).not.toHaveProperty("measurements");
  });

  it("findOutlierByNetworkCode returns only outlier measurements", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T17:00:00Z", 100, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 10, false);
    const outliers = await repo.findOutlierByNetworkCode(network.code);
    expect(Array.isArray(outliers)).toBe(true);
    expect(outliers.some(m => m.value === 100)).toBe(true);
    expect(outliers.every(m => m.isOutlier)).toBe(true);
  });
  it("getMeasurementsWithStatsBySensorMac returns default stats if no measurements", async () => {
  const { network, gateway, sensor } = await createHierarchy();
  const result = await repo.getMeasurementsWithStatsBySensorMac(
    sensor.macAddress,
    network.code,
    gateway.macAddress
  );
  expect(result.measurements.length).toBe(0);
  expect(result.stats.mean).toBe(0);
  });

  it("findByNetworkCode returns empty array if no measurements", async () => {
    const { network } = await createHierarchy();
    const measurements = await repo.findByNetworkCode(network.code);
    expect(measurements.length).toBe(0);
  });

  it("getStatsBySensorMac with only one measurement", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T16:00:00Z", 42, false);
    const result = await repo.getStatsBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress
    );
    expect(result.stats.mean).toBe(42);
    expect(result.stats.variance).toBe(0);
  });
  // new test cases
  

  it("findBySensorMac: returns empty array if sensor exists but has no measurements", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    const measurements = await repo.findBySensorMac(sensor.macAddress, network.code, gateway.macAddress);
    expect(measurements).toEqual([]);
  });

  it("findBySensorMac: filters by startDate only", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T10:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T12:00:00Z", 20, false);
    const measurements = await repo.findBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress,
      "2025-02-18T11:00:00Z"
    );
    expect(measurements.length).toBe(1);
    expect(measurements[0].value).toBe(20);
  });

  it("findBySensorMac: filters by endDate only", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T10:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T12:00:00Z", 20, false);
    const measurements = await repo.findBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress,
      undefined,
      "2025-02-18T11:00:00Z"
    );
    expect(measurements.length).toBe(1);
    expect(measurements[0].value).toBe(10);
  });

  it("findBySensorMac: filters by startDate and endDate", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T09:00:00Z", 5, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T10:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T11:00:00Z", 15, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T12:00:00Z", 20, false);
    const measurements = await repo.findBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress,
      "2025-02-18T10:00:00Z",
      "2025-02-18T11:00:00Z"
    );
    expect(measurements.length).toBe(2);
    expect(measurements.map(m => m.value)).toEqual([15, 10]);
  });

  it("getMeasurementsWithStatsBySensorMac: handles negative and zero values", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T10:00:00Z", 0, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T11:00:00Z", -10, false);
    const result = await repo.getMeasurementsWithStatsBySensorMac(
      sensor.macAddress,
      network.code,
      gateway.macAddress
    );
    expect(result.measurements.length).toBe(2);
    expect(result.stats.mean).toBe(-5);
  });


  it("getMeasurementsWithStatsByNetworkCode: filters by sensorMacs", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T10:00:00Z", 10, false);
    const result = await repo.getMeasurementsWithStatsByNetworkCode(network.code, undefined, undefined, [sensor.macAddress]);
    expect(result.length).toBe(1);
    expect(result[0].sensorMacAddress).toBe(sensor.macAddress);
  });

  it("findOutlierByNetworkCode: returns empty array if no outliers", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T10:00:00Z", 10, false);
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T11:00:00Z", 12, false);
    const outliers = await repo.findOutlierByNetworkCode(network.code);
    expect(outliers).toEqual([]);
  });

  it("calculateStats: returns correct stats for a single measurement", async () => {
    const { network, gateway, sensor } = await createHierarchy();
    await repo.create(network.code, gateway.macAddress, sensor.macAddress, "2025-02-18T10:00:00Z", 42, false);
    const measurements = await repo.findBySensorMac(sensor.macAddress, network.code, gateway.macAddress);
    const stats = repo.calculateStats(measurements);
    expect(stats.mean).toBe(42);
    expect(stats.variance).toBe(0);
    expect(stats.upperThreshold).toBe(42);
    expect(stats.lowerThreshold).toBe(42);
  });
});