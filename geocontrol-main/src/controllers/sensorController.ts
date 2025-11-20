import { Sensor as SensorDTO } from "@dto/Sensor";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { SensorRepository } from "@repositories/SensorRepository";
import { mapSensorDAOToDTO } from "@services/mapperService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";


// Retrieve all sensors for a specific gateway
export async function getAllSensors(networkCode: string, gatewayMac: string): Promise<SensorDTO[]> {
  const repo = new SensorRepository();
  const sensors = await repo.getAllSensorsByGateway(networkCode, gatewayMac);
  return sensors.map(mapSensorDAOToDTO);
}

// Retrieve a specific sensor by its MAC address
export async function getSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<SensorDTO> {
  const sensorRepo = new SensorRepository();
  return mapSensorDAOToDTO(await sensorRepo.getSensorByMacAddress(networkCode, gatewayMac, sensorMac));
}

// Create a new sensor for a specific gateway
export async function createSensor(sensorDto: SensorDTO, networkCode: string, gatewayMacAddress: string): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.createSensorForGateway(
    sensorDto.macAddress,
    sensorDto.name,
    sensorDto.description,
    sensorDto.variable,
    sensorDto.unit,
    networkCode,
    gatewayMacAddress
  );
}

// Update a sensor
export async function updateSensor(networkCode: string, gatewayMac:string, sensorMac:string, updatedFields: Partial<SensorDTO>): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.updateSensor(networkCode, gatewayMac, sensorMac, updatedFields);
}

// Delete a sensor
export async function deleteSensor(networkCode: string, gatewayMac:string, sensorMac:string): Promise<void> {
  const sensorRepo = new SensorRepository();
  await sensorRepo.deleteSensor(networkCode, gatewayMac, sensorMac);
}