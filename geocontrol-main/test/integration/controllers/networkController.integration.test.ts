import * as networkController from "@controllers/networkController";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { NetworkRepository } from "@repositories/NetworkRepository"

// Mock del repository per isolare il test del controller
jest.mock("@repositories/NetworkRepository");

describe("NetworkController integration", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  describe("getAllNetworks", () => {
    it("should retrieve all networks and map them to DTOs", async () => {
      // Arrange
      const fakeNetworksDAO: NetworkDAO[] = [
        { id: 1, code: "NET1", name: "Network One", description: "First network" },
        { id: 2, code: "NET2", name: "Network Two", description: "Second network" }
      ];

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getAllNetworks: jest.fn().mockResolvedValue(fakeNetworksDAO)
      }));

      // Act
      const result = await networkController.getAllNetworks();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].code).toBe("NET1");
      expect(result[0].name).toBe("Network One");
      expect(result[0].description).toBe("First network");
      expect(result[1].code).toBe("NET2");
    });

    it("should return empty array when no networks exist", async () => {
      // Arrange
      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getAllNetworks: jest.fn().mockResolvedValue([])
      }));

      // Act
      const result = await networkController.getAllNetworks();

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("createNetwork", () => {
    it("should create a network and return the mapped DTO", async () => {
      // Arrange
      const networkData = {
        code: "TESTNET",
        name: "Test Network",
        description: "For testing"
      };

      const createdNetworkDAO: NetworkDAO = {
        ...networkData,
        id: 1 // Supponiamo che il DB aggiunga un ID
      };

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        createNetwork: jest.fn().mockResolvedValue(createdNetworkDAO)
      }));

      // Act
      const result = await networkController.createNetwork(networkData);

      // Assert
      expect(result.code).toBe("TESTNET");
      expect(result.name).toBe("Test Network");
      expect(result.description).toBe("For testing");
      // Verifica che i campi interni non siano esposti
      expect(result).not.toHaveProperty("id");
      expect(result).not.toHaveProperty("createdAt");
      expect(result).not.toHaveProperty("updatedAt");
    });
  });

  describe("getNetwork", () => {
    it("should retrieve a specific network by code and map to DTO", async () => {
      // Arrange
      const fakeNetworkDAO: NetworkDAO = {
        code: "NET1",
        name: "Network One",
        description: "First network",
        id: 1
      };

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(fakeNetworkDAO)
      }));

      // Act
      const result = await networkController.getNetwork("NET1");

      // Assert
      expect(result.code).toBe("NET1");
      expect(result.name).toBe("Network One");
      expect(result.description).toBe("First network");
      // Verifica che i campi interni non siano esposti
      expect(result).not.toHaveProperty("id");
      expect(result).not.toHaveProperty("createdAt");
      expect(result).not.toHaveProperty("updatedAt");
    });
  });

  describe("updateNetwork", () => {
    it("should update a network and return the mapped DTO", async () => {
      // Arrange
      const updateData = {
        name: "Updated Network",
        description: "Updated description"
      };

      const updatedNetworkDAO: NetworkDAO = {
        code: "NET1",
        ...updateData,
        id: 1
      };

      const mockRepository = {
        updateNetwork: jest.fn().mockResolvedValue(updatedNetworkDAO),
        getNetworkByCode: jest.fn().mockResolvedValue({
          code: "NET1",
          name: "Original Name",
          description: "Original description"
        })
      };

      (NetworkRepository as jest.Mock).mockImplementation(() => mockRepository);

      // Act
      const result = await networkController.updateNetwork("NET1", updateData);

      // Assert
      expect(mockRepository.updateNetwork).toHaveBeenCalledWith("NET1", updateData);
      expect(result.code).toBe("NET1");
      expect(result.name).toBe("Updated Network");
      expect(result.description).toBe("Updated description");
    });
  });

  describe("deleteNetwork", () => {
    it("should delete a network by code", async () => {
      // Arrange
      const mockDelete = jest.fn().mockResolvedValue(true);
      
      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        deleteNetwork: mockDelete,
        getNetworkByCode: jest.fn().mockResolvedValue({
          code: "NET1",
          name: "Network to delete"
        })
      }));

      // Act
      await networkController.deleteNetwork("NET1");

      // Assert
      expect(mockDelete).toHaveBeenCalledWith("NET1");
    });
  });



  //limite




  

});






