import * as sensorController from "@controllers/sensorController";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorDAO } from "@models/dao/SensorDAO";

// Mock dei repository
jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/NetworkRepository");
jest.mock("@repositories/GatewayRepository");

describe("SensorController integration", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  describe("getAllSensors", () => {
    it("should retrieve all sensors and map them to DTOs", async () => {
      // Arrange
      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getAllNetworks: jest.fn().mockResolvedValue([
          { code: "NET01", name: "Network 1", description: "desc" }
        ])
      }));
      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getAllGateways: jest.fn().mockResolvedValue([
          { macAddress: "00:11:22:33:44:55", name: "GW1", description: "desc" }
        ])
      }));
      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getAllSensorsByGateway: jest.fn().mockResolvedValue([
          {
            id: 1,
            macAddress: "AA:BB:CC:DD:EE:FF",
            name: "Sensor 1",
            description: "First sensor",
            variable: "temperature",
            unit: "C",
            gatewayMacAddress: "00:11:22:33:44:55",
            gateway: undefined,
            measurements: []
          }
        ])
      }));

      // Act
      //FAIL
      const result = await sensorController.getAllSensors("NET01", "00:11:22:33:44:55");

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].macAddress).toBe("AA:BB:CC:DD:EE:FF");
      expect(result[0].name).toBe("Sensor 1");
    });
  });

  describe("getSensor", () => {
    it("should retrieve a specific sensor by macAddress and map to DTO", async () => {
      // Arrange
      const fakeSensorDAO: SensorDAO = {
        id: 1,
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Sensor 1",
        description: "First sensor",
        variable: "temperature",
        unit: "C",
        gatewayMacAddress: "00:11:22:33:44:55",
        gateway: undefined,
        measurements: []
      };

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getSensorByMacAddress: jest.fn().mockResolvedValue(fakeSensorDAO)
      }));

      // Act
      const result = await sensorController.getSensor("NET01", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF");

      // Assert
      expect(result.macAddress).toBe("AA:BB:CC:DD:EE:FF");
      expect(result.name).toBe("Sensor 1");
      expect(result.variable).toBe("temperature");
    });
  });

  describe("createSensor", () => {
    it("should create a sensor for a gateway", async () => {
      // Arrange
      const sensorDto = {
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Sensor 1",
        description: "First sensor",
        variable: "temperature",
        unit: "C"
      };

      const mockCreate = jest.fn().mockResolvedValue({});
      (SensorRepository as jest.Mock).mockImplementation(() => ({
        createSensorForGateway: mockCreate
      }));

      // Act
      await sensorController.createSensor(sensorDto as any, "NET01", "00:11:22:33:44:55");

      // Assert
      expect(mockCreate).toHaveBeenCalledWith(
        sensorDto.macAddress,
        sensorDto.name,
        sensorDto.description,
        sensorDto.variable,
        sensorDto.unit,
        "NET01",
        "00:11:22:33:44:55"
      );
    });
  });

  describe("updateSensor", () => {
    it("should update a sensor", async () => {
      // Arrange
      const mockUpdate = jest.fn().mockResolvedValue({});
      (SensorRepository as jest.Mock).mockImplementation(() => ({
        updateSensor: mockUpdate
      }));

      // Act
      await sensorController.updateSensor("NET01", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF", { name: "Updated" });

      // Assert
      expect(mockUpdate).toHaveBeenCalledWith("NET01", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF", { name: "Updated" });
    });
  });

  describe("deleteSensor", () => {
    it("should delete a sensor by macAddress", async () => {
      // Arrange
      const mockDelete = jest.fn().mockResolvedValue({});
      (SensorRepository as jest.Mock).mockImplementation(() => ({
        deleteSensor: mockDelete
      }));

      // Act
      await sensorController.deleteSensor("NET01", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF");

      // Assert
      expect(mockDelete).toHaveBeenCalledWith("NET01", "00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF");
    });
  });
});
