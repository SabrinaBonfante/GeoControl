import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { SensorDAO } from "@dao/SensorDAO";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(SensorDAO).clear();
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("SensorRepository: SQLite in-memory", () => {
  const repo = new SensorRepository();

  async function setupNetworkAndGateway() {
    const networkRepo = TestDataSource.getRepository(NetworkDAO);
    const gatewayRepo = TestDataSource.getRepository(GatewayDAO);

    const network = await networkRepo.save({
      code: "NET1",
      name: "Network One"
    });

    const gateway = await gatewayRepo.save({
      macAddress: "00:11:22:33:44:55",
      name: "Gateway 1",
      networkCode: "NET1",
      network: network
    });

    return { network, gateway };
  }

  it("create sensor for gateway", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    const sensor = await repo.createSensorForGateway(
      "AA:BB:CC:DD:EE:FF",
      "Sensor 1",
      "Test sensor",
      "temperature",
      "C",
      "NET1",
      "00:11:22:33:44:55"
    );

    expect(sensor.macAddress).toBe("AA:BB:CC:DD:EE:FF");
    expect(sensor.name).toBe("Sensor 1");

    // Check it is retrievable
    const found = await repo.getSensorByMacAddress("NET1", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF");
    expect(found.macAddress).toBe("AA:BB:CC:DD:EE:FF");
  });

  it("get all sensors by gateway", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    await repo.createSensorForGateway(
      "AA:BB:CC:DD:EE:FF",
      "Sensor 1",
      "Test sensor",
      "temperature",
      "C",
      "NET1",
      "00:11:22:33:44:55"
    );
    await repo.createSensorForGateway(
      "YY:ZZ:YY:ZZ:YY:ZZ",
      "Sensor 2",
      "Test sensor 2",
      "humidity",
      "%",
      "NET1",
      "00:11:22:33:44:55"
    );

    const sensors = await repo.getAllSensorsByGateway("NET1", "00:11:22:33:44:55");
    expect(sensors).toHaveLength(2);
    expect(sensors.map(s => s.macAddress).sort()).toEqual(["AA:BB:CC:DD:EE:FF", "YY:ZZ:YY:ZZ:YY:ZZ"].sort());
  });

  it("get sensor by mac: not found", async () => {
    const { network, gateway } = await setupNetworkAndGateway();
    await expect(
      repo.getSensorByMacAddress("NET1", "00:11:22:33:44:55", "NOTFOUND")
    ).rejects.toThrow(NotFoundError);
  });

  it("create sensor: conflict", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    await repo.createSensorForGateway(
      "AA:BB:CC:DD:EE:FF",
      "Sensor 1",
      "Test sensor",
      "temperature",
      "C",
      "NET1",
      "00:11:22:33:44:55"
    );

    await expect(
      repo.createSensorForGateway(
        "AA:BB:CC:DD:EE:FF",
        "Sensor 1 bis",
        "Test sensor bis",
        "humidity",
        "%",
        "NET1",
        "00:11:22:33:44:55"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("update sensor", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    await repo.createSensorForGateway(
      "AA:BB:CC:DD:EE:FF",
      "Sensor 1",
      "Test sensor",
      "temperature",
      "C",
      "NET1",
      "00:11:22:33:44:55"
    );

    const updated = await repo.updateSensor(
      "NET1",
      "00:11:22:33:44:55",
      "AA:BB:CC:DD:EE:FF",
      { name: "Updated Sensor" }
    );

    expect(updated.name).toBe("Updated Sensor");
  });

  it("update sensor: not found", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    await expect(
      repo.updateSensor(
        "NET1",
        "00:11:22:33:44:55",
        "NOTFOUND",
        { name: "Updated Sensor" }
      )
    ).rejects.toThrow(NotFoundError);
  });

  it("update sensor: conflict on macAddress", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    await repo.createSensorForGateway(
      "AA:BB:CC:DD:EE:FF",
      "Sensor 1",
      "Test sensor",
      "temperature",
      "C",
      "NET1",
      "00:11:22:33:44:55"
    );
    await repo.createSensorForGateway(
      "YY:ZZ:YY:ZZ:YY:ZZ",
      "Sensor 2",
      "Test sensor 2",
      "humidity",
      "%",
      "NET1",
      "00:11:22:33:44:55"
    );

    await expect(
      repo.updateSensor(
        "NET1",
        "00:11:22:33:44:55",
        "AA:BB:CC:DD:EE:FF",
        { macAddress: "YY:ZZ:YY:ZZ:YY:ZZ" }
      )
    ).rejects.toThrow(ConflictError);
  });

  it("delete sensor", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    await repo.createSensorForGateway(
      "AA:BB:CC:DD:EE:FF",
      "Sensor 1",
      "Test sensor",
      "temperature",
      "C",
      "NET1",
      "00:11:22:33:44:55"
    );

    await repo.deleteSensor("NET1", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF");

    await expect(
      repo.getSensorByMacAddress("NET1", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF")
    ).rejects.toThrow(NotFoundError);
  });

  it("delete sensor: not found", async () => {
    const { network, gateway } = await setupNetworkAndGateway();

    await expect(
      repo.deleteSensor("NET1", "00:11:22:33:44:55", "NOTFOUND")
    ).rejects.toThrow(NotFoundError);
  });
});