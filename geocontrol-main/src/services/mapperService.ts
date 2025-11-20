import { Token as TokenDTO } from "@dto/Token";
import { User as UserDTO } from "@dto/User";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { UserDAO } from "@models/dao/UserDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { UserType } from "@models/UserType";
import { Network as NetworkDTO } from "@dto/Network";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";

import { Stats as StatsDTO } from "@dto/Stats"; // Aggiungi questa importazione
import { start } from "repl";


export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password
  }) as UserDTO;
}
export function createSensorDTO(
  macAddress: string,
  name: string,
  description: string,
  variable: string,
  unit: string,
  gatewayMacAddress?: string
): SensorDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    variable,
    unit,
    gatewayMacAddress
  }) as SensorDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}

export function mapSensorDAOToDTO(sensorDAO: SensorDAO): SensorDTO {
  return createSensorDTO(
    sensorDAO.macAddress,
    sensorDAO.name,
    sensorDAO.description,
    sensorDAO.variable,
    sensorDAO.unit,
    sensorDAO.gateway?.macAddress // Accedi al macAddress dalla relazione gateway
  );
}

export function createNetworkDTO(
  code: string,
  name: string,
  description?: string,
  gateways?: any[]
): NetworkDTO {
  return removeNullAttributes({
    code,
    name,
    description,
    gateways
  }) as NetworkDTO;
}

export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  return createNetworkDTO(
    networkDAO.code,
    networkDAO.name,
    networkDAO.description,
    networkDAO.gateways?.map(mapGatewayDAOToDTO) // Mappiamo i gateway
  );
}

export function createGatewayDTO(
  macAddress: string,
  name?: string,
  description?: string, 
  sensors?: SensorDTO[]
): GatewayDTO {
  return removeNullAttributes({
    macAddress,
    name,
    description,
    sensors
  }) as GatewayDTO;
}


export function mapGatewayDAOToDTO(gatewayDAO: GatewayDAO): GatewayDTO {
  return createGatewayDTO(
    gatewayDAO.macAddress,
    gatewayDAO.name,
    gatewayDAO.description,
    gatewayDAO.sensors?.map(mapSensorDAOToDTO)
  );
}

export function createMeasurementDTO(
  createdAt: Date,
  value: number,
  isOutlier?: boolean
): MeasurementDTO {
  return removeNullAttributes({
    createdAt,
    value,
    isOutlier: isOutlier ?? false // Imposta un valore predefinito per isOutlier
  }) as MeasurementDTO;
}

export function mapMeasurementDAOToDTO(measurementDAO: MeasurementDAO): MeasurementDTO {
  return createMeasurementDTO(
    measurementDAO.createdAt,
    measurementDAO.value,
    measurementDAO.isOutlier
  );
}

export function createMeasurementsDTO(
  sensorMac: string,
  measurements: MeasurementDTO[],
  stats?: StatsDTO
): MeasurementsDTO {
  return removeNullAttributes({
    sensorMac,
    measurements,
    stats
  }) as MeasurementsDTO;
}

export function mapStatsToDTO(stats: StatsDTO): StatsDTO {
  return removeNullAttributes({ 
    startDate: stats.startDate,
    endDate: stats.endDate,
    mean: stats.mean,
    variance: stats.variance,
    upperThreshold: stats.upperThreshold,
    lowerThreshold: stats.lowerThreshold,
  }) as StatsDTO;
}

export function mapMeasurementsWithStatsToDTO(
  sensorMac: string,
  measurementsDAO: MeasurementDAO[],
  stats: StatsDTO
): MeasurementsDTO {
  return createMeasurementsDTO(
    sensorMac,
    measurementsDAO.map(mapMeasurementDAOToDTO),
    mapStatsToDTO(stats)
  );
}

function removeNullAttributes<T>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}
