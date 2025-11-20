import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import { UserType } from "@models/UserType";

describe("Users API E2E Tests", () => {
  // Tokens for different user roles
  let adminToken: string;
  let operatorToken: string;
  let viewerToken: string;
  
  beforeAll(async () => {
    await beforeAllE2e();
    adminToken = generateToken(TEST_USERS.admin);
    operatorToken = generateToken(TEST_USERS.operator);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  describe("GET /users", () => {
    it("should return all users for admin", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      
      // Verify user structure and no passwords
      const user = res.body[0];
      expect(user).toHaveProperty("username");
      expect(user).toHaveProperty("type");
      expect(user).not.toHaveProperty("password");
    });

    it("should return 401 when no token provided", async () => {
      const res = await request(app).get("/api/v1/users");
      expect(res.status).toBe(401);
    });

    it("should return 403 when non-admin user tries to access", async () => {
      const res = await request(app)
        .get("/api/v1/users")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe("GET /users/:username", () => {
    it("should return a specific user for admin", async () => {
      const res = await request(app)
        .get("/api/v1/users/operator")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.username).toBe("operator");
      expect(res.body.type).toBe("operator");
      expect(res.body).not.toHaveProperty("password");
    });

    it("should return 401 when no token provided", async () => {
      const res = await request(app).get("/api/v1/users/admin");
      expect(res.status).toBe(401);
    });

    it("should return 403 when non-admin user tries to access", async () => {
      const res = await request(app)
        .get("/api/v1/users/admin")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 404 when user not found", async () => {
      const res = await request(app)
        .get("/api/v1/users/nonexistentuser")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe("POST /users", () => {
    it("should create a new user when admin", async () => {
      const newUser = {
        username: `testuser-${Date.now()}`,
        password: "Password123!",
        type: UserType.Viewer
      };

      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(newUser);

      expect(res.status).toBe(201);
      
      // Verify user was created
      const checkRes = await request(app)
        .get(`/api/v1/users/${newUser.username}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(checkRes.status).toBe(200);
      expect(checkRes.body.username).toBe(newUser.username);
      expect(checkRes.body.type).toBe(newUser.type);
    });

    it("should return 400 when required fields are missing", async () => {
      const invalidUser = {
        username: "invaliduser"
        // missing password and type
      };

      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(invalidUser);

      expect(res.status).toBe(400);
    });

    it("should return 401 when no token provided", async () => {
      const newUser = {
        username: "unauthuser",
        password: "Password123!",
        type: UserType.Viewer
      };

      const res = await request(app)
        .post("/api/v1/users")
        .send(newUser);

      expect(res.status).toBe(401);
    });

    it("should return 403 when non-admin tries to create user", async () => {
      const newUser = {
        username: "unauthorizeduser",
        password: "Password123!",
        type: UserType.Viewer
      };

      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${operatorToken}`)
        .send(newUser);

      expect(res.status).toBe(403);
    });

    it("should return 409 when username already exists", async () => {
      // First create a user
      const username = `conflictuser-${Date.now()}`;
      await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          username,
          password: "Password123!",
          type: UserType.Viewer
        });

      // Try to create again with same username
      const res = await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          username,
          password: "DifferentPass456!",
          type: UserType.Operator
        });

      expect(res.status).toBe(409);
    });
  });

  describe("DELETE /users/:username", () => {
    it("should delete a user when admin", async () => {
      // First create a user to delete
      const username = `deleteuser-${Date.now()}`;
      await request(app)
        .post("/api/v1/users")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          username,
          password: "Password123!",
          type: UserType.Viewer
        });

      // Verify user was created
      const checkRes = await request(app)
        .get(`/api/v1/users/${username}`)
        .set("Authorization", `Bearer ${adminToken}`);
      expect(checkRes.status).toBe(200);

      // Delete the user
      const deleteRes = await request(app)
        .delete(`/api/v1/users/${username}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(deleteRes.status).toBe(204);

      // Verify user was deleted
      const verifyRes = await request(app)
        .get(`/api/v1/users/${username}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(verifyRes.status).toBe(404);
    });

    it("should return 401 when no token provided", async () => {
      const res = await request(app).delete("/api/v1/users/someuser");
      expect(res.status).toBe(401);
    });

    it("should return 403 when non-admin tries to delete user", async () => {
      const res = await request(app)
        .delete("/api/v1/users/viewer")
        .set("Authorization", `Bearer ${operatorToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 404 when trying to delete non-existent user", async () => {
      const res = await request(app)
        .delete("/api/v1/users/nonexistentuser123")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});