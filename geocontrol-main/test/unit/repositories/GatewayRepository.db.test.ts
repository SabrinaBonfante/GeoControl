import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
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
  await TestDataSource.getRepository(GatewayDAO).clear();
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("GatewayRepository: SQLite in-memory", () => {
  const repo = new GatewayRepository();

  async function setupNetwork() {
    const networkRepo = TestDataSource.getRepository(NetworkDAO);
    const network = await networkRepo.save({
      code: "NET1",
      name: "Network One"
    });
    return network;
  }

  it("should create a gateway for a network", async () => {
    const network = await setupNetwork();
    const gateway = await repo.createGateway(network, "00:11:22:33:44:55", "Gateway 1", "Test Gateway");
    
    expect(gateway.macAddress).toBe("00:11:22:33:44:55");
    expect(gateway.name).toBe("Gateway 1");

    // Retrieve and check
    const found = await repo.getGateway(network.code, "00:11:22:33:44:55");
    expect(found.macAddress).toBe("00:11:22:33:44:55");
  });

  it("should throw NotFoundError when gateway is not found", async () => {
    const network = await setupNetwork();
    await expect(
      repo.getGateway(network.code, "FF:FF:FF:FF:FF:FF")
    ).rejects.toThrow(NotFoundError);
  });
    it("should retrieve all gateways for a network", async () => {
    const network = await setupNetwork();
    
    // Crea più gateway per la stessa rete
    await repo.createGateway(network, "00:11:22:33:44:55", "Gateway 1", "Test Gateway");
    await repo.createGateway(network, "00:11:22:33:44:66", "Gateway 2", "Second Gateway");

    // Recupera tutti i gateway associati alla rete
    const allGateways = await repo.getAllGateways(network.code);
    
    expect(allGateways).toHaveLength(2);
    const macs = allGateways.map((g) => g.macAddress);
    expect(macs).toContain("00:11:22:33:44:55");
    expect(macs).toContain("00:11:22:33:44:66");
  });
  it("should throw ConflictError when creating a gateway with a duplicate MAC", async () => {
    const network = await setupNetwork();
    await repo.createGateway(network, "00:11:22:33:44:55", "Gateway 1", "Test Gateway");
    
    await expect(
      repo.createGateway(network, "00:11:22:33:44:55", "Gateway Duplicate", "Duplicate Gateway")
    ).rejects.toThrow(ConflictError);
  });

  it("should update a gateway", async () => {
    const network = await setupNetwork();
    await repo.createGateway(network, "00:11:22:33:44:55", "Gateway 1", "Test Gateway");

    const updated = await repo.updateGateway(network.code, "00:11:22:33:44:55", {
      name: "Updated Gateway",
      description: "Updated Description"
    });
    expect(updated.name).toBe("Updated Gateway");
    expect(updated.description).toBe("Updated Description");
    expect(updated.macAddress).toBe("00:11:22:33:44:55");
  });

  it("should throw NotFoundError when updating a non-existent gateway", async () => {
    const network = await setupNetwork();
    await expect(
      repo.updateGateway(network.code, "FF:FF:FF:FF:FF:FF", { name: "Updated" })
    ).rejects.toThrow(NotFoundError);
  });

  it("should throw ConflictError when updating a gateway with a duplicate MAC", async () => {
    const network = await setupNetwork();
    const gateway1 = await repo.createGateway(network, "00:11:22:33:44:55", "Gateway 1", "Test Gateway 1");
    const gateway2 = await repo.createGateway(network, "00:11:22:33:44:66", "Gateway 2", "Test Gateway 2");

    await expect(
      repo.updateGateway(network.code, gateway1.macAddress, { macAddress: gateway2.macAddress })
    ).rejects.toThrow(ConflictError);
  });

  it("should delete a gateway", async () => {
    const network = await setupNetwork();
    const gateway = await repo.createGateway(network, "00:11:22:33:44:55", "Gateway 1", "Test Gateway");
    await repo.deleteGateway(network.code, gateway.macAddress);

    await expect(
      repo.getGateway(network.code, gateway.macAddress)
    ).rejects.toThrow(NotFoundError);
  });

  it("should throw NotFoundError when deleting a non-existent gateway", async () => {
    const network = await setupNetwork();
    await expect(
      repo.deleteGateway(network.code, "FF:FF:FF:FF:FF:FF")
    ).rejects.toThrow(NotFoundError);
  });
});