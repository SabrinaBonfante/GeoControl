import AppError from "@models/errors/AppError";
import { Router, Request } from "express";
import {
  getAllGateways,
  getGateway,
  createGateway,
  updateGateway,
  deleteGateway
} from "@controllers/gatewayController";
import { Gateway } from "@dto/Gateway";
import { authenticateUser } from "../middlewares/authMiddleware";
import { UserType } from "../models/UserType";

const router = Router({ mergeParams: true });

// Get all gateways (Any authenticated user)
router.get("", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req: Request<{networkCode: string}>, res, next) => {
  try {
    const networkCode = req.params.networkCode;
    const gateways = await getAllGateways(networkCode);
    res.status(200).json(gateways);
  } catch (err) {
    next(err);
  }
});

// Create a new gateway (Admin & Operator)
router.post("", authenticateUser([UserType.Admin, UserType.Operator]), async (req: Request<{networkCode: string}>, res, next) => {
  try {
    const networkCode = req.params.networkCode;
    const gatewayDto: Gateway = req.body;
    await createGateway(networkCode, gatewayDto);
    res.status(201).send();
  } catch (err) {
    next(err);
  }
});

// Get a specific gateway (Any authenticated user)
router.get("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]), async (req: Request<{networkCode: string, gatewayMac: string}>, res, next) => {
  try {
    const networkCode = req.params.networkCode;
    const gatewayMac = req.params.gatewayMac;
    const gateway = await getGateway(networkCode, gatewayMac);
    res.status(200).json(gateway);
  } catch (err) {
    next(err);
  }
});

// Update a gateway (Admin & Operator)
router.patch("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req: Request<{networkCode: string, gatewayMac: string}>, res, next) => {
  try {
    const networkCode = req.params.networkCode;
    const gatewayMacToUpdate = req.params.gatewayMac; // Usa il MAC dall'URL
    const updatedFieldsFromBody = req.body;
    await updateGateway(networkCode, gatewayMacToUpdate, updatedFieldsFromBody);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// Delete a gateway (Admin & Operator)
router.delete("/:gatewayMac", authenticateUser([UserType.Admin, UserType.Operator]), async (req: Request<{networkCode: string, gatewayMac: string}>, res, next) => {
  try {
    const networkCode = req.params.networkCode;
    const gatewayMac = req.params.gatewayMac;
    await deleteGateway(networkCode,gatewayMac);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
