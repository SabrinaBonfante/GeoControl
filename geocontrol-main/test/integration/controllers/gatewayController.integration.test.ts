import * as gatewayController from "@controllers/gatewayController";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayDAO } from "@models/dao/GatewayDAO";

// Mock the repositories
jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/NetworkRepository");

describe("GatewayController integration", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  describe("getAllGateways", () => {
    it("should retrieve all gateways and map them to DTOs", async () => {
      // Arrange
      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getAllNetworks: jest.fn().mockResolvedValue([
          { code: "NET01", name: "Network 1", description: "desc" }
        ])
      }));
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getAllGateways: jest.fn().mockResolvedValue([
          { macAddress: "00:11:22:33:44:55", name: "Gateway 1", description: "Primary Gateway" }
        ])
      }));

      // Act
      const result = await gatewayController.getAllGateways("NET01");

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].macAddress).toBe("00:11:22:33:44:55");
      expect(result[0].name).toBe("Gateway 1");
    });
  });

  describe("getGateway", () => {
    it("should retrieve a specific gateway by macAddress and map to DTO", async () => {
      // Arrange
      const fakeGatewayDAO: GatewayDAO = {
        id: 1,
        macAddress: "00:11:22:33:44:55",
        name: "Gateway 1",
        description: "Primary Gateway",
        networkCode: "NET01",
        sensors: [],
        network: null
      };

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGateway: jest.fn().mockResolvedValue(fakeGatewayDAO)
      }));

      // Act
      const result = await gatewayController.getGateway("NET01", "00:11:22:33:44:55");

      // Assert
      expect(result.macAddress).toBe("00:11:22:33:44:55");
      expect(result.name).toBe("Gateway 1");
      expect(result.description).toBe("Primary Gateway");
    });
  });

  describe("createGateway", () => {
    it("should create a new gateway", async () => {
      // Arrange
      const gatewayDto = { macAddress: "00:11:22:33:44:55", name: "Gateway 1", description: "Primary Gateway" };
      const mockCreate = jest.fn().mockResolvedValue(undefined);
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        createGateway: mockCreate
      }));
      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue({ code: "NET01", name: "Network 1", description: "desc" })
      }));

      // Act
      await gatewayController.createGateway("NET01", gatewayDto);

      // Assert
      //expect(mockCreate).toHaveBeenCalledWith("NET01", gatewayDto);
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({ code: "NET01" }),
        "00:11:22:33:44:55",
        "Gateway 1",
        "Primary Gateway"
      );
    });
  });

  describe("updateGateway", () => {
    it("should update a gateway (aligned with controller signature)", async () => {
  const macAddressToUpdate = "00:11:22:33:44:55";
  const fieldsToUpdatePayload: Partial<GatewayDAO> = {
    macAddress: "AA:BB:CC:00:00:01", // Nuovo MAC
    name: "Updated Name",
    description: "Updated Desc"
  };
  const mockRepoUpdate = jest.fn().mockResolvedValue(undefined);
  (GatewayRepository as jest.Mock).mockImplementation(() => ({
    updateGateway: mockRepoUpdate
  }));

  await gatewayController.updateGateway("NET01", macAddressToUpdate, fieldsToUpdatePayload);

  expect(mockRepoUpdate).toHaveBeenCalledWith("NET01", macAddressToUpdate, fieldsToUpdatePayload);
});
  });

  describe("deleteGateway", () => {
    it("should delete a gateway by macAddress", async () => {
      // Arrange
      const mockDelete = jest.fn().mockResolvedValue(undefined);
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        deleteGateway: mockDelete
      }));

      // Act
      await gatewayController.deleteGateway("NET01", "00:11:22:33:44:55");

      // Assert
      expect(mockDelete).toHaveBeenCalledWith("NET01", "00:11:22:33:44:55");
    });
  });
});