import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as networkController from "@controllers/networkController";
import { UserType } from "@models/UserType";
import { Network as NetworkDTO } from "@dto/Network";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

jest.mock("@services/authService");
jest.mock("@controllers/networkController");

describe("NetworkRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /networks", () => {
    it("should return all networks for authenticated users", async () => {
      const mockNetworks: NetworkDTO[] = [
        { code: "NET1", name: "Network 1", description: "First test network" },
        { code: "NET2", name: "Network 2", description: "Second test network" }
      ];

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getAllNetworks as jest.Mock).mockResolvedValue(mockNetworks);

      const response = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetworks);
      expect(authService.processToken).toHaveBeenCalled();
      expect(networkController.getAllNetworks).toHaveBeenCalled();
    });

    it("should return 401 when no token provided", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });
  });

  describe("POST /networks", () => {
    it("should create a new network for admin users", async () => {
      const newNetwork: NetworkDTO = {
        code: "NEWNET",
        name: "New Network",
        description: "Created in test"
      };

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.createNetwork as jest.Mock).mockResolvedValue(newNetwork);

      const response = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", token)
        .send(newNetwork);

      expect(response.status).toBe(201);
      expect(networkController.createNetwork).toHaveBeenCalledWith(newNetwork);
    });

    it("should return 403 when non-admin/operator users try to create", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", token)
        .send({ code: "TEST", name: "Test" });

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("should return 409 when network code already exists", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.createNetwork as jest.Mock).mockImplementation(() => {
        throw new ConflictError("Network with code DUPLICATE already exists");
      });

      const response = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", token)
        .send({ code: "DUPLICATE", name: "Duplicate" });

      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(/already exists/);
    });
  });

  describe("GET /networks/:networkCode", () => {
    it("should return a specific network", async () => {
      const mockNetwork: NetworkDTO = {
        code: "NET1",
        name: "Network 1",
        description: "Test network"
      };

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getNetwork as jest.Mock).mockResolvedValue(mockNetwork);

      const response = await request(app)
        .get("/api/v1/networks/NET1")
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockNetwork);
      expect(networkController.getNetwork).toHaveBeenCalledWith("NET1");
    });

    it("should return 404 when network does not exist", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.getNetwork as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network with code NONEXISTENT not found");
      });

      const response = await request(app)
        .get("/api/v1/networks/NONEXISTENT")
        .set("Authorization", token);

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/not found/);
    });
  });

  describe("PATCH /networks/:networkCode", () => {
    it("should update a network", async () => {
      const updateData = {
        name: "Updated Network",
        description: "Updated description"
      };

      const updatedNetwork: NetworkDTO = {
        code: "NET1",
        ...updateData
      };

      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockResolvedValue(updatedNetwork);

      const response = await request(app)
        .patch("/api/v1/networks/NET1")
        .set("Authorization", token)
        .send(updateData);

      expect(response.status).toBe(204);
      expect(networkController.updateNetwork).toHaveBeenCalledWith("NET1", updateData);
    });

    it("should return 403 when non-admin/operator users try to update", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .patch("/api/v1/networks/NET1")
        .set("Authorization", token)
        .send({ name: "Update attempt" });

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("should return 404 when network to update does not exist", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network with code NONEXISTENT not found");
      });

      const response = await request(app)
        .patch("/api/v1/networks/NONEXISTENT")
        .set("Authorization", token)
        .send({ name: "Update attempt" });

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/not found/);
    });

    it("should return 409 when updating to an existing network code", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.updateNetwork as jest.Mock).mockImplementation(() => {
        throw new ConflictError("Network with code EXISTING already exists");
      });

      const response = await request(app)
        .patch("/api/v1/networks/NET1")
        .set("Authorization", token)
        .send({ code: "EXISTING" });

      expect(response.status).toBe(409);
      expect(response.body.message).toMatch(/already exists/);
    });
  });

  describe("DELETE /networks/:networkCode", () => {
    it("should delete a network", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .delete("/api/v1/networks/NET1")
        .set("Authorization", token);

      expect(response.status).toBe(204);
      expect(networkController.deleteNetwork).toHaveBeenCalledWith("NET1");
    });

    it("should return 403 when non-admin/operator users try to delete", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .delete("/api/v1/networks/NET1")
        .set("Authorization", token);

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("should return 404 when network to delete does not exist", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (networkController.deleteNetwork as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network with code NONEXISTENT not found");
      });

      const response = await request(app)
        .delete("/api/v1/networks/NONEXISTENT")
        .set("Authorization", token);

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/not found/);
    });
  });
});