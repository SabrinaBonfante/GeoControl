import request from "supertest";
import * as authService from "@services/authService";
import * as measurementController from "@controllers/measurementController";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { app } from "@app";

jest.mock("@services/authService");

jest.mock("@controllers/measurementController");

describe("MeasurementRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET";
  const gatewayMac = "GW";
  const sensorMac = "SENS";

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /measurements", () => {
    it("should create a measurement", async () => {
      const body = [{ value: 22.5, createdAt: "2024-01-01T00:00:00.000Z" }];
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.createMeasurement as jest.Mock).mockResolvedValue(body);

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", token)
        .send(body);

      expect(response.status).toBe(201);
      expect(authService.processToken).toHaveBeenCalled();
      expect(measurementController.createMeasurement).toHaveBeenCalledWith(
        networkCode, gatewayMac, sensorMac, body
      );
    });

    it("should return 401 when unauthorized", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized: No token provided");
      });

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", "Bearer invalid")
        .send([{ value: 22.5,createdAt: "2024-01-01T00:00:00.000Z"  }]);

      expect(response.status).toBe(401);
      expect(response.body.message).toMatch(/Unauthorized/);
    });

    it("should return 403 when forbidden", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new InsufficientRightsError("Forbidden: Insufficient rights");
      });

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", token)
        .send([{ value: 22.5,createdAt: "2024-01-01T00:00:00.000Z"  }]);

      expect(response.status).toBe(403);
      expect(response.body.message).toMatch(/Insufficient rights/);
    });

    it("should return 404 if network does not exist", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.createMeasurement as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network not found");
      });

      const response = await request(app)
        .post(`/api/v1/networks/FAKENET/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", token)
        .send([{ value: 22.5, createdAt: "2024-01-01T00:00:00.000Z" }]);

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/not found/i);
    });

    it("should return 400 for invalid payload (not array)", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);

      const response = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", token)
        .send({ value: 22.5, createdAt: "2024-01-01T00:00:00.000Z" });

      expect(response.status).toBe(400);
    });
  });

  describe("GET /measurements", () => {
    it("should get measurements by network", async () => {
      const mockResult = [
        { sensorMacAddress: sensorMac, measurements: [{ value: 22.5, createdAt: "2024-01-01T00:00:00.000Z" }] }
      ];
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getMeasurementsByNetwork as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/measurements`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(measurementController.getMeasurementsByNetwork).toHaveBeenCalledWith(
        networkCode, undefined, undefined, undefined
      );
    });

    it("should return 401 when unauthorized", async () => {
      (authService.processToken as jest.Mock).mockImplementation(() => {
        throw new UnauthorizedError("Unauthorized");
      });

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/measurements`)
        .set("Authorization", "Bearer invalid");

      expect(response.status).toBe(401);
    });

    it("should return 404 if network does not exist", async () => {
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getMeasurementsByNetwork as jest.Mock).mockImplementation(() => {
        throw new NotFoundError("Network not found");
      });

      const response = await request(app)
        .get(`/api/v1/networks/FAKENET/measurements`)
        .set("Authorization", token);

      expect(response.status).toBe(404);
      expect(response.body.message).toMatch(/not found/i);
    });
  });

  describe("GET /stats", () => {
    it("should get stats by network", async () => {
      const mockResult = [
         {
          sensorMacAddress: sensorMac,
          stats: {
            startDate: "2025-02-18T15:00:00Z",
            endDate: "2025-02-18T17:00:00Z",
            mean: 10,
            variance: 2,
            upperThreshold: 14,
            lowerThreshold: 6
          }
        }
      ];
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getStatsByNetwork as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/stats`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(measurementController.getStatsByNetwork).toHaveBeenCalledWith(
        networkCode, undefined, undefined, undefined
      );
    });
  });

  describe("GET /outliers", () => {
    it("should get outliers by network", async () => {
      const mockResult = [
       {
          sensorMacAddress: sensorMac,
          stats: {
            startDate: "2025-02-18T15:00:00Z",
            endDate: "2025-02-18T17:00:00Z",
            mean: 23.45,
            variance: 7.56,
            upperThreshold: 28.95,
            lowerThreshold: 17.95
          },
          measurements: [
            {
              createdAt: "2025-02-18T15:30:00Z",
              value: 30.86,
              isOutlier: true
            },
            {
              createdAt: "2025-02-18T16:00:00Z",
              value: 12.34,
              isOutlier: true
            }
          ]
        }
      ];
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getOutliersByNetwork as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/outliers`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(measurementController.getOutliersByNetwork).toHaveBeenCalledWith(
        networkCode, undefined, undefined, undefined
      );
    });
  });

  describe("GET /sensor measurements", () => {
    it("should get measurements by sensor", async () => {
      const mockResult = {
        sensorMacAddress: sensorMac,
        stats: {
          startDate: "2025-02-18T15:00:00Z",
          endDate: "2025-02-18T17:00:00Z",
          mean: 23.45,
          variance: 7.56,
          upperThreshold: 28.95,
          lowerThreshold: 17.95
        },
        measurements: [
          {
            createdAt: "2025-02-18T15:30:00Z",
            value: 25.86,
            isOutlier: false
          },
          {
            createdAt: "2025-02-18T16:00:00Z",
            value: 25.34,
            isOutlier: false
          }
        ]
      };
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getMeasurementsBySensor as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(measurementController.getMeasurementsBySensor).toHaveBeenCalledWith(
        sensorMac, networkCode, gatewayMac, undefined, undefined
      );
    });
  });

  describe("GET /sensor stats", () => {
    it("should get stats by sensor", async () => {
      const mockResult ={
        startDate: "2025-02-18T15:00:00Z",
        endDate: "2025-02-18T17:00:00Z",
        mean: 10,
        variance: 2,
        upperThreshold: 14,
        lowerThreshold: 6
      };
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getStatsBySensor as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/stats`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(measurementController.getStatsBySensor).toHaveBeenCalledWith(
        sensorMac, networkCode, gatewayMac, undefined, undefined
      );
    });
  });

  describe("GET /sensor outliers", () => {
    it("should get outliers by sensor", async () => {
      const mockResult = {
        sensorMacAddress: sensorMac,
          "stats": {
          "startDate": "2025-02-18T15:00:00Z",
          "endDate": "2025-02-18T17:00:00Z",
          "mean": 23.45,
          "variance": 7.56,
          "upperThreshold": 28.95,
          "lowerThreshold": 17.95
        },
        "measurements": [
          {
            "createdAt": "2025-02-18T15:30:00Z",
            "value": 30.86,
            "isOutlier": true
          }
        ]
      };
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
      (measurementController.getOutliersBySensor as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}/outliers`)
        .set("Authorization", token);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockResult);
      expect(measurementController.getOutliersBySensor).toHaveBeenCalledWith(
        sensorMac, networkCode, gatewayMac, undefined, undefined
      );
        });
  });
  describe("GET /networks/:networkCode/stats - sensorMacs query parsing", () => {
    beforeEach(() => {
      jest.clearAllMocks();
      (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    });

    it("should handle sensorMacs as array of single MACs", async () => {
      const mockResult = [{
          sensorMacAddress: "11:22",
          stats: {
            startDate: "2025-02-18T15:00:00Z",
            endDate: "2025-02-18T17:00:00Z",
            mean: 23.45,
            variance: 7.56,
            upperThreshold: 28.95,
            lowerThreshold: 17.95
          }
        },
        {
          sensorMacAddress: "33:44",
          stats: {
            startDate: "2025-02-18T15:00:00Z",
            endDate: "2025-02-18T17:00:00Z",
            mean: 20.12,
            variance: 3.14,
            upperThreshold: 26.4,
            lowerThreshold: 13.84
          }
        }
      ];
      (measurementController.getStatsByNetwork as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/stats`)
      .set("Authorization", token)
      .query({ sensorMacs: ["11:22", "33:44"] });

      expect(response.status).toBe(200);
      expect(measurementController.getStatsByNetwork).toHaveBeenCalledWith(
        networkCode, undefined, undefined, ["11:22", "33:44"]
      );
    });

    it("should handle sensorMacs as array with comma-separated string", async () => {
      const mockResult = [{
          sensorMacAddress: "11:22",
          stats: {
            startDate: "2025-02-18T15:00:00Z",
            endDate: "2025-02-18T17:00:00Z",
            mean: 23.45,
            variance: 7.56,
            upperThreshold: 28.95,
            lowerThreshold: 17.95
          }
        },
        {
          sensorMacAddress: "33:44",
          stats: {
            startDate: "2025-02-18T15:00:00Z",
            endDate: "2025-02-18T17:00:00Z",
            mean: 20.12,
            variance: 3.14,
            upperThreshold: 26.4,
            lowerThreshold: 13.84
          }
        }
      ];
      (measurementController.getStatsByNetwork as jest.Mock).mockResolvedValue(mockResult);

      const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/stats`)
      .set("Authorization", token)
      .query({ sensorMacs: "11:22,33:44" });

      expect(response.status).toBe(200);
      expect(measurementController.getStatsByNetwork).toHaveBeenCalledWith(
        networkCode, undefined, undefined, ["11:22", "33:44"]
      );
    });
  });
});

