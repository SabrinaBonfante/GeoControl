import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import { UserType } from "@models/UserType";
import { Gateway } from "@models/dto/Gateway";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";

jest.mock("@services/authService");
jest.mock("@controllers/gatewayController");

describe("GatewayRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";
  const gatewayMac = "00:11:22:33:44:55";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("get all gateways", async () => {
    const mockGateways: Gateway[] = [
      { macAddress: "00:11:22:33:44:55", name: "Gateway 1", description: "Test Gateway" },
      { macAddress: "66:77:88:99:AA:BB", name: "Gateway 2", description: "Second Gateway" }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockResolvedValue(mockGateways);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockGateways);
    expect(authService.processToken).toHaveBeenCalled();
    expect(gatewayController.getAllGateways).toHaveBeenCalledWith(networkCode);
  });

  it("get all gateways: 401 Unauthorized", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized");
    });

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get a specific gateway", async () => {
    const mockGateway: Gateway = { macAddress: gatewayMac, name: "Gateway 1", description: "Test Gateway" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGateway as jest.Mock).mockResolvedValue(mockGateway);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockGateway);
    expect(gatewayController.getGateway).toHaveBeenCalledWith(networkCode, gatewayMac);
  });

  it("create a new gateway", async () => {
    const newGateway = { macAddress: "66:77:88:99:AA:BB", name: "New Gateway", description: "New gateway description" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send(newGateway);

    expect(response.status).toBe(201);
    expect(gatewayController.createGateway).toHaveBeenCalledWith(networkCode, newGateway);
  });

  /*it("update a gateway", async () => {
    const updatedGateway = { name: "Updated Gateway", description: "Updated Description" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token)
      .send(updatedGateway);

    expect(response.status).toBe(204);
    expect(gatewayController.updateGateway).toHaveBeenCalledWith(networkCode, gatewayMac, updatedGateway);
  });*/
  it("update a gateway", async () => {
  const updatedGateway = { 
    macAddress: gatewayMac,    
    name: "Updated Gateway", 
    description: "Updated Description" 
  };

  (authService.processToken as jest.Mock).mockResolvedValue(undefined);
  (gatewayController.updateGateway as jest.Mock).mockResolvedValue(undefined);

  const response = await request(app)
    .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
    .set("Authorization", token)
    .send(updatedGateway);

  expect(response.status).toBe(204);
  expect(gatewayController.updateGateway).toHaveBeenCalledWith(
    networkCode,
    gatewayMac,
    { name: "Updated Gateway", description: "Updated Description", macAddress:gatewayMac } // mapped payload from the route
  );
});

  it("delete a gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(204);
    expect(gatewayController.deleteGateway).toHaveBeenCalledWith(networkCode, gatewayMac);
  });

  it("create a gateway: 409 conflict", async () => {
    const newGateway = { macAddress: gatewayMac, name: "New Gateway", description: "New gateway" };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockRejectedValue(new ConflictError("Gateway with MAC already exists"));

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send(newGateway);

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already exists/);
  });

  it("get a gateway: 404 not found", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGateway as jest.Mock).mockRejectedValue(new NotFoundError("Gateway not found"));

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/NOTFOUND`)
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });
});