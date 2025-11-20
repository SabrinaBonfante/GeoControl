import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as sensorController from "@controllers/sensorController";
import { UserType } from "@models/UserType";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";

jest.mock("@services/authService");
jest.mock("@controllers/sensorController");

describe("SensorRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";
  const gatewayMac = "00:11:22:33:44:55";
  const sensorMac = "AA:BB:CC:DD:EE:FF";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("get all sensors", async () => {
    const mockSensors: SensorDTO[] = [
      { macAddress: "AA:BB:CC:DD:EE:FF", name: "Sensor 1" },
      { macAddress: "YY:ZZ:YY:ZZ:YY:ZZ", name: "Sensor 2" }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockResolvedValue(mockSensors);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockSensors);
    expect(authService.processToken).toHaveBeenCalled();
    expect(sensorController.getAllSensors).toHaveBeenCalledWith(networkCode, gatewayMac);
  });

  it("get all sensors: 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get a specific sensor", async () => {
    const mockSensor: SensorDTO = { macAddress: sensorMac, name: "Sensor 1" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockResolvedValue(mockSensor);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockSensor);
    expect(sensorController.getSensor).toHaveBeenCalledWith(networkCode, gatewayMac, sensorMac);
  });

  it("create a new sensor", async () => {
    const newSensor = { macAddress: "FF:EE:DD:CC:BB:AA", name: "New Sensor" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send(newSensor);

    expect(response.status).toBe(201);
    expect(sensorController.createSensor).toHaveBeenCalledWith(newSensor, networkCode, gatewayMac);
  });

  it("update a sensor", async () => {
    const updatedSensor = { name: "Updated Sensor" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send(updatedSensor);

    expect(response.status).toBe(204);
    expect(sensorController.updateSensor).toHaveBeenCalledWith(networkCode, gatewayMac, sensorMac, updatedSensor);
  });

  it("delete a sensor", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(204);
    expect(sensorController.deleteSensor).toHaveBeenCalledWith(networkCode, gatewayMac, sensorMac);
  });

  it("create a sensor: 409 conflict", async () => {
    const newSensor = { macAddress: "FF:EE:DD:CC:BB:AA", name: "New Sensor" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockRejectedValue(new ConflictError("Sensor mac address already in use"));

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send(newSensor);

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already in use/);
  });

  it("get a sensor: 404 not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensor as jest.Mock).mockRejectedValue(new NotFoundError("Sensor not found"));

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/NOTFOUND`)
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });
});