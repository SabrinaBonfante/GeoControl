import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("Networks E2E Tests", () => {
  // Token per ciascun tipo di utente
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;

  // Network di test che verrà creata e manipolata durante i test
  const testNetwork = {
    code: "TESTNET",
    name: "Test Network",
    description: "Network created for testing purposes"
  };

  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    // Pulizia dopo tutti i test
    try {
      await request(app)
        .delete(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`);
    } catch (error) {
      // Ignora errori durante la pulizia
    }
    await afterAllE2e();
  });

  describe("GET /networks", () => {
    it("should return all networks for admin users (200)", async () => {
      const res = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return all networks for operator users (200)", async () => {
      const res = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
    

    it("should return all networks for viewer users (200)", async () => {
      const res = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return 401 for unauthenticated requests", async () => {
      const res = await request(app)
        .get("/api/v1/networks");

      expect(res.status).toBe(401);
    });
  });

  describe("POST /networks", () => {
    it("should create a new network for admin users (201)", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testNetwork);

      expect(res.status).toBe(201);
    });

    it("should create a new network for operator users (201)", async () => {
      const operatorNetwork = {
        code: "OPNET",
        name: "Operator Network",
        description: "Created by operator"
      };

      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(operatorNetwork);

      expect(res.status).toBe(201);

      // Clean up
      await request(app)
        .delete(`/api/v1/networks/${operatorNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`);
    });

    it("should return 403 when viewer tries to create a network", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          code: "VIEWERNET",
          name: "Viewer Network",
          description: "Attempt by viewer"
        });

      expect(res.status).toBe(403);
    });

    it("should return 400 for missing required fields", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Missing Code Network"
        });

      expect(res.status).toBe(400);
    });

    it("should return 409 for duplicate network code", async () => {
      const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(testNetwork); // Trying to create with same code

      expect(res.status).toBe(409);
    });
  });

  describe("GET /networks/:networkCode", () => {
    it("should get a specific network for admin users (200)", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(testNetwork.code);
      expect(res.body.name).toBe(testNetwork.name);
      expect(res.body.description).toBe(testNetwork.description);
    });

    it("should get a specific network for operator users (200)", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(testNetwork.code);
    });

    it("should get a specific network for viewer users (200)", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(testNetwork.code);
    });

    it("should return 404 for non-existent network", async () => {
      const res = await request(app)
        .get("/api/v1/networks/NONEXISTENT")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });

    it("should return 401 for unauthenticated requests", async () => {
      const res = await request(app)
        .get(`/api/v1/networks/${testNetwork.code}`);

      expect(res.status).toBe(401);
    });
  });

  describe("PATCH /networks/:networkCode", () => {
    it("should update a network for admin users (204)", async () => {
      const updatedNetwork = {
        code: testNetwork.code,
        name: "Updated Test Network",
        description: "Updated description"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(updatedNetwork);

      expect(res.status).toBe(204);

      // Verify the update
      const checkRes = await request(app)
        .get(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(checkRes.body.name).toBe(updatedNetwork.name);
      expect(checkRes.body.description).toBe(updatedNetwork.description);
    });

    it("should update a network for operator users (204)", async () => {
      const updatedNetwork = {
        code: testNetwork.code,
        name: "Operator Updated Network",
        description: "Updated by operator"
      };

      const res = await request(app)
        .patch(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(updatedNetwork);

      expect(res.status).toBe(204);

      // Verify the update
      const checkRes = await request(app)
        .get(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(checkRes.body.name).toBe(updatedNetwork.name);
      expect(checkRes.body.description).toBe(updatedNetwork.description);
    });

    it("should return 403 when viewer tries to update a network", async () => {
      const res = await request(app)
        .patch(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          name: "Viewer Attempt",
          description: "Attempt to update by viewer"
        });

      expect(res.status).toBe(403);
    });

    it("should return 404 for non-existent network", async () => {
      const res = await request(app)
        .patch("/api/v1/networks/NONEXISTENT")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Update Non-existent",
          description: "Should fail"
        });

      expect(res.status).toBe(404);
    });

    it("should return 409 when updating to existing network code", async () => {
      // First create another network
      const anotherNetwork = {
        code: "ANOTHER",
        name: "Another Network",
        description: "For conflict testing"
      };

      await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(anotherNetwork);

      // Try to update the test network to use the code of another network
      const res = await request(app)
        .patch(`/api/v1/networks/${testNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          code: "ANOTHER", // This code already exists
          name: "Updated Test Network",
          description: "Updated description"
        });

      expect(res.status).toBe(409);

      // Clean up
      await request(app)
        .delete(`/api/v1/networks/${anotherNetwork.code}`)
        .set("Authorization", `Bearer ${adminToken}`);
    });
  });

  describe("DELETE /networks/:networkCode", () => {
    // Create a temporary network for deletion tests
    let tempNetworkCode: string;

    beforeEach(async () => {
      const tempNetwork = {
        code: `TEMP${Date.now()}`,
        name: "Temporary Network",
        description: "Will be deleted"
      };

      await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(tempNetwork);

      tempNetworkCode = tempNetwork.code;
    });

    it("should delete a network for admin users (204)", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${tempNetworkCode}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);

      // Verify deletion
      const checkRes = await request(app)
        .get(`/api/v1/networks/${tempNetworkCode}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(checkRes.status).toBe(404);
    });

    it("should delete a network for operator users (204)", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${tempNetworkCode}`)
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(204);

      // Verify deletion
      const checkRes = await request(app)
        .get(`/api/v1/networks/${tempNetworkCode}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(checkRes.status).toBe(404);
    });

    it("should return 403 when viewer tries to delete a network", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${tempNetworkCode}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);

      // Clean up for this test
      await request(app)
        .delete(`/api/v1/networks/${tempNetworkCode}`)
        .set("Authorization", `Bearer ${adminToken}`);
    });

    it("should return 404 for non-existent network", async () => {
      const res = await request(app)
        .delete("/api/v1/networks/NONEXISTENT")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});