import { CONFIG } from "@config";
import AppError from "@models/errors/AppError";
import { Router } from "express";
import { authenticateUser } from "../middlewares/authMiddleware"; // Importa il middleware di autenticazione
import { UserType } from "@models/UserType"; // Importa i tipi di utente
import {
  createMeasurement,
  getMeasurementsBySensor,
  getStatsBySensor,
  getOutliersBySensor,
  getMeasurementsByNetwork,
  getStatsByNetwork,
  getOutliersByNetwork
} from "../controllers/measurementController";
import { MeasurementFromJSON } from "@models/dto/Measurement";
import { MeasurementsFromJSON } from "@models/dto/Measurements";

const router = Router();

// Store a measurement for a sensor (Admin & Operator)
// Aggiungere questa nuova route che supporta la gerarchia completa
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;

      // Verifica che req.body sia un array
      if (!Array.isArray(req.body)) {
        return next(new AppError("Expected an array of measurements", 400));
      }

      // Passa tutti i parametri gerarchici al controller
      await createMeasurement(
        networkCode,
        gatewayMac,
        sensorMac,
        req.body
      );

      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);
// Retrieve measurements for a specific sensor (All authenticated users)
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser(), // Tutti gli utenti autenticati possono leggere
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const { startDate, endDate } = req.query;

      const result = await getMeasurementsBySensor(
        sensorMac,
        networkCode,
        gatewayMac,
        startDate as string,
        endDate as string
      );
      const finalResponse = Array.isArray(result)
        ? (result.length > 0 ? result[0] : {
          sensorMac: sensorMac,
          measurements: [],
          stats: {
            mean: 0,
            variance: 0,
            upperThreshold: 0,
            lowerThreshold: 0,
            startDate: null,
            endDate: null
          }
        })
        : result;

      res.status(200).json(finalResponse);

    } catch (error) {
      next(error);
    }

  }
);

// Retrieve statistics for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats",
  authenticateUser(), // Tutti gli utenti autenticati possono leggere
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const { startDate, endDate } = req.query;

      const stats = await getStatsBySensor(
        sensorMac,
        networkCode,
        gatewayMac,
        startDate as string,
        endDate as string
      );
      res.status(200).json(stats);
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers",
  authenticateUser(), // Tutti gli utenti autenticati possono leggere
  async (req, res, next) => {
    try {
      const { networkCode, gatewayMac, sensorMac } = req.params;
      const { startDate, endDate } = req.query;

      const result = await getOutliersBySensor(
        sensorMac,
        networkCode,
        gatewayMac,
        startDate as string,
        endDate as string
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
  authenticateUser(),
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const { startDate, endDate } = req.query; // ← Aggiungi sensorMacs
      let sensorMacs = req.query.sensorMacs;

      let macArray: string[] | undefined = undefined;

      if (sensorMacs) {
        // Se è già un array, usalo come tale
        if (Array.isArray(sensorMacs)) {
          // Gestisci entrambi i casi: ["11:22,33:44"] e ["11:22", "33:44"]
          macArray = sensorMacs.flatMap(mac => {
            // Se la stringa contiene virgole, dividi in più MAC
            if (typeof mac === 'string' && mac.includes(',')) {
              return mac.split(',').map(m => m.trim());
            }
            // Altrimenti, semplicemente converti in string
            return String(mac);
          });
        }
      }

      const result = await getMeasurementsByNetwork(
        networkCode,
        startDate as string,
        endDate as string,
        macArray as string[] // ← Passa sensorMacs al controller
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
);


// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
  authenticateUser(), // Tutti gli utenti autenticati possono leggere
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const { startDate, endDate } = req.query; // ← Aggiungi sensorMacs
      let sensorMacs = req.query.sensorMacs;

      let macArray: string[] | undefined = undefined;

      if (sensorMacs) {
        if (Array.isArray(sensorMacs)) {
          // Gestisci entrambi i casi: ["11:22,33:44"] e ["11:22", "33:44"]
          macArray = sensorMacs.flatMap(mac => {
            // Se la stringa contiene virgole, dividi in più MAC
            if (typeof mac === 'string' && mac.includes(',')) {
              return mac.split(',').map(m => m.trim());
            }
            // Altrimenti, semplicemente converti in string
            return String(mac);
          });
        }
      }

      const result = await getStatsByNetwork(
        networkCode,
        startDate as string,
        endDate as string,
        macArray as string[] // ← Passa sensorMacs al controller
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
  authenticateUser(), // Tutti gli utenti autenticati possono leggere
  async (req, res, next) => {
    try {
      const { networkCode } = req.params;
      const { startDate, endDate } = req.query;

      let sensorMacs = req.query.sensorMacs;

      let macArray: string[] | undefined = undefined;

      if (sensorMacs) {
        if (Array.isArray(sensorMacs)) {
          // Gestisci entrambi i casi: ["11:22,33:44"] e ["11:22", "33:44"]
          macArray = sensorMacs.flatMap(mac => {
            // Se la stringa contiene virgole, dividi in più MAC
            if (typeof mac === 'string' && mac.includes(',')) {
              return mac.split(',').map(m => m.trim());
            }
            // Altrimenti, semplicemente converti in string
            return String(mac);
          });
        }
      }

      const results = await getOutliersByNetwork(
        networkCode,
        startDate as string,
        endDate as string,
        macArray as string[]
      );
      res.status(200).json(results);
    } catch (error) {
      next(error);
    }
  }
);

export default router;