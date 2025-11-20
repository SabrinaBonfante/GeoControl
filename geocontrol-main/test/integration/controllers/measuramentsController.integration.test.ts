import * as measurementController from "@controllers/measurementController";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";

// Mock del repository
jest.mock("@repositories/MeasurementRepository");

describe("MeasurementController integration", () => {
    afterEach(() => {
        jest.resetAllMocks();
    });

    it("getMeasurementsByNetwork: should call repo and map result", async () => {
        const fakeDAO: MeasurementDAO = {
        id: 1,
        sensorMacAddress: "11:11:11:11:11:11",
        createdAt: new Date(),
        value: 42,
        isOutlier: false,
        sensor: null
        };

        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        getMeasurementsWithStatsByNetworkCode: jest.fn().mockResolvedValue([
            {
            sensorMacAddress: "11:11:11:11:11:11",
            measurements: [fakeDAO],
            stats: { mean: 42, variance: 0, upperThreshold: 42, lowerThreshold: 42, startDate: new Date(), endDate: new Date() }
            }
        ])
        }));

        const result = await measurementController.getMeasurementsByNetwork("TESTNET");
        expect(result).toHaveLength(1);
        expect(result[0].sensorMacAddress).toBe("11:11:11:11:11:11");
        expect(result[0].measurements[0].value).toBe(42);
    });

    it("getStatsByNetwork: should call repo and map stats", async () => {
        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        getStatsByNetworkCode: jest.fn().mockResolvedValue([
            {
            sensorMacAddress: "11:11:11:11:11:11",
            stats: { mean: 10, variance: 2, upperThreshold: 12, lowerThreshold: 8, startDate: new Date(), endDate: new Date() }
            }
        ])
        }));

        const result = await measurementController.getStatsByNetwork("TESTNET");
        expect(result).toHaveLength(1);
        expect(result[0].stats.mean).toBe(10);
    });

    it("getOutliersByNetwork: should group outliers and map stats", async () => {
        const fakeDAO: MeasurementDAO = {
        id: 2,
        sensorMacAddress: "AA:BB:CC:DD:EE:FF",
        createdAt: new Date(),
        value: 99,
        isOutlier: true,
        sensor: null
        };

        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        findOutlierByNetworkCode: jest.fn().mockResolvedValue([fakeDAO]),
        getStatsBySensorMac: jest.fn().mockResolvedValue({
            stats: { mean: 50, variance: 25, upperThreshold: 100, lowerThreshold: 0, startDate: new Date(), endDate: new Date() }
        }),
        findAllSensorIdOfAllMesauments: jest.fn().mockResolvedValue(["AA:BB:CC:DD:EE:FF"])
        }));

        const result = await measurementController.getOutliersByNetwork("TESTNET");
        expect(result).toHaveLength(1);
        expect(result[0].sensorMacAddress).toBe("AA:BB:CC:DD:EE:FF");
        expect(result[0].measurements[0].isOutlier).toBe(true);
        expect(result[0].stats.mean).toBe(50);
    });

    it("createMeasurement: should save and map measurements", async () => {
        const fakeDAO: MeasurementDAO = {
        id: 3,
        sensorMacAddress: "SENS1",
        createdAt: new Date(),
        value: 55,
        isOutlier: false,
        sensor: null
        };

        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        create: jest.fn().mockResolvedValue(fakeDAO)
        }));

        const result = await measurementController.createMeasurement(
        "NET", "GW", "SENS1",
        [{ value: 55, createdAt: new Date() }]
        );
        expect(result).toHaveLength(1);
        expect(result[0].value).toBe(55);
    });

    it("createMeasurement: should throw error if value is missing", async () => {
        await expect(
        measurementController.createMeasurement("NET", "GW", "SENS1", [{ createdAt: new Date() } as any])
        ).rejects.toThrow("Measurement value is required and cannot be null");
    });

    it("getOutliersBySensor: should return outliers and stats for a sensor", async () => {
        const fakeDAO: MeasurementDAO = {
        id: 4,
        sensorMacAddress: "SENS2",
        createdAt: new Date(),
        value: 100,
        isOutlier: true,
        sensor: null
        };

        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        getOutliersBySensorMac: jest.fn().mockResolvedValue([fakeDAO]),
        getStatsBySensorMac: jest.fn().mockResolvedValue({
            stats: { mean: 80, variance: 10, upperThreshold: 120, lowerThreshold: 60, startDate: new Date(), endDate: new Date() }
        })
        }));

        const result = await measurementController.getOutliersBySensor("SENS2", "NET", "GW");
        expect(result.sensorMacAddress).toBe("SENS2");
        expect(result.measurements[0].isOutlier).toBe(true);
        expect(result.stats.mean).toBe(80);
    });

    it("getStatsBySensor: should return stats for a sensor", async () => {
        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        getStatsBySensorMac: jest.fn().mockResolvedValue({
            stats: { mean: 70, variance: 5, upperThreshold: 90, lowerThreshold: 50, startDate: new Date(), endDate: new Date() }
        })
        }));

        const result = await measurementController.getStatsBySensor("SENS3", "NET", "GW");
        expect(result.mean).toBe(70);
    });

    it("getMeasurementsBySensor: should return measurements and stats for a sensor", async () => {
        const fakeDAO: MeasurementDAO = {
        id: 5,
        sensorMacAddress: "SENS4",
        createdAt: new Date(),
        value: 33,
        isOutlier: false,
        sensor: null
        };

        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        getMeasurementsWithStatsBySensorMac: jest.fn().mockResolvedValue({
            sensorMacAddress: "SENS4",
            measurements: [fakeDAO],
            stats: { mean: 33, variance: 0, upperThreshold: 33, lowerThreshold: 33, startDate: new Date(), endDate: new Date() }
        })
        }));

        const result = await measurementController.getMeasurementsBySensor("SENS4", "NET", "GW");
        expect(result.sensorMacAddress).toBe("SENS4");
        expect(result.measurements[0].value).toBe(33);
        expect(result.stats.mean).toBe(33);
    });

    it("getMeasurementsBySensor: should return default stats if repo returns no stats", async () => {
        (MeasurementRepository as jest.Mock).mockImplementation(() => ({
        getMeasurementsWithStatsBySensorMac: jest.fn().mockResolvedValue({
            sensorMacAddress: "SENS5",
            measurements: []
            // stats is missing
        })
        }));

        const result = await measurementController.getMeasurementsBySensor("SENS5", "NET", "GW");
        expect(result.stats.mean).toBe(0);
        expect(result.stats.variance).toBe(0);
    });

});