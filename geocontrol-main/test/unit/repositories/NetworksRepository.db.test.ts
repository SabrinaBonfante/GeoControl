import { NetworkRepository } from "@repositories/NetworkRepository";
import {
  initializeTestDataSource,
  closeTestDataSource,
  TestDataSource
} from "@test/setup/test-datasource";
import { NetworkDAO } from "@dao/NetworkDAO";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

beforeAll(async () => {
  await initializeTestDataSource();
});

afterAll(async () => {
  await closeTestDataSource();
});

beforeEach(async () => {
  await TestDataSource.getRepository(NetworkDAO).clear();
});

describe("NetworkRepository: SQLite in-memory", () => {
  const repo = new NetworkRepository();

  it("create network", async () => {
    const network = await repo.createNetwork(
    "NET1",
      "Network One",
       "Test network"
    );
    expect(network).toMatchObject({
      code: "NET1",
      name: "Network One",
      description: "Test network"
    });

    const found = await repo.getNetworkByCode("NET1");
    expect(found.code).toBe("NET1");
  });

  it("find network by code: not found", async () => {
    await expect(repo.getNetworkByCode("NONEXISTENT")).rejects.toThrow(
      NotFoundError
    );
  });

  it("create network: conflict", async () => {
    await repo.createNetwork(
       "NET1",
      "Network One",
       "Test network"
    );
    await expect(
      repo.createNetwork(
       "NET1",
      "Duplicate Network",
       "Should fail"
      )
    ).rejects.toThrow(ConflictError);
  });

  it("get all networks: empty", async () => {
    const networks = await repo.getAllNetworks();
    expect(networks).toEqual([]);
  });

  it("get all networks: with data", async () => {
    await repo.createNetwork( "NET1",  "First Network" );
    await repo.createNetwork( "NET2",  "Second Network" );
    
    const networks = await repo.getAllNetworks();
    expect(networks).toHaveLength(2);
    expect(networks.map(n => n.code).sort()).toEqual(["NET1", "NET2"]);
  });

  it("update network", async () => {
    await repo.createNetwork(
   "NET1",
    "Original Name",
  "Original description"
    );

    const updated = await repo.updateNetwork("NET1", {
      name: "Updated Name",
      description: "Updated description"
    });

    expect(updated.code).toBe("NET1");
    expect(updated.name).toBe("Updated Name");
    expect(updated.description).toBe("Updated description");

    const found = await repo.getNetworkByCode("NET1");
    expect(found.name).toBe("Updated Name");
  });

  it("update network: not found", async () => {
    await expect(
      repo.updateNetwork("NONEXISTENT", { name: "New Name" })
    ).rejects.toThrow(NotFoundError);
  });

  it("update network code: conflict", async () => {
    await repo.createNetwork( "NET1", "First Network" );
    await repo.createNetwork( "NET2",  "Second Network" );

    await expect(
      repo.updateNetwork("NET1", { code: "NET2" })
    ).rejects.toThrow(ConflictError); //guarda userrepository riga 32, tu utilizzi findOrThrowNotFound invece dovresti usare  lo stesso che viene utilizzato nello userepository
  });

  it("delete network", async () => {
    await repo.createNetwork( "NET1",  "Test Network" );
    
    await repo.deleteNetwork("NET1");
    
    await expect(repo.getNetworkByCode("NET1")).rejects.toThrow(NotFoundError);
  });

  it("delete network: not found", async () => {
    await expect(repo.deleteNetwork("NONEXISTENT")).rejects.toThrow(
      NotFoundError
    );
  });
});