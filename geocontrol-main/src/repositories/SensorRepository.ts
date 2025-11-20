import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { SensorDAO } from "@dao/SensorDAO"; 
import { GatewayDAO } from "@dao/GatewayDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";

export class SensorRepository {
  private repo: Repository<SensorDAO>;
  private gatewayRepo: Repository<GatewayDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(SensorDAO);
    this.gatewayRepo = AppDataSource.getRepository(GatewayDAO);
  }
  // da chiamate API

  // Retrieve all sensors of a specific gateway
  async getAllSensorsByGateway(networkCode:string, gatewayMacAddress: string): Promise<SensorDAO[]> {
    // Controllo gateway esistente e appartenente alla rete
    const gateway = await this.gatewayRepo.findOne({
      where: { macAddress: gatewayMacAddress, networkCode },
    });
    findOrThrowNotFound(
      [gateway],
      () => !!gateway,
      `Gateway with macAddress '${gatewayMacAddress}' not found`
    );

    return this.repo.find({
      where: { gateway: { macAddress: gatewayMacAddress }  },
      relations: ["gateway"],
    });
  }

  // Crea un nuovo sensore per un gateway
  async createSensorForGateway(
    macAddress: string,
    name: string,
    description: string,
    variable: string,
    unit: string,
    networkCode: string,
    gatewayMac: string
  ): Promise<SensorDAO> {
    // Controllo gateway
    const gateway = await this.gatewayRepo.findOne({
      where: { macAddress: gatewayMac, network: { code: networkCode } },
      relations: ["network"]
    });
    findOrThrowNotFound(
      [gateway],
      () => !!gateway,
      `Gateway with MAC '${gatewayMac}' does not exist in network '${networkCode}'`
    );

    // Controllo duplicato
    const existing = await this.repo.findOne({ where: { macAddress } });
    throwConflictIfFound(
      [existing],
      () => !!existing,
      `Sensor with MAC '${macAddress}' already exists`
    );

    const sensor = this.repo.create({
      macAddress,
      name,
      description,
      variable,
      unit,
      gateway: gateway!
    });
    return this.repo.save(sensor);
  }
  
  // Retrieve a specific sensor by its MAC address
  async getSensorByMacAddress(networkCode: string, gatewayMac:string, sensorMac:string): Promise<SensorDAO> {
      //Controllo gateway esistente e appartenente alla rete
      const gateway = await this.gatewayRepo.findOne({
          where: { macAddress: gatewayMac, networkCode },
      });
      findOrThrowNotFound(
          [gateway],
          () => !!gateway,
          `Gateway with macAddress '${gatewayMac}' not found`
      );
      //controllo sensore
      const sensor = await this.repo.findOne({
          where: { macAddress: sensorMac, gateway: { macAddress: gatewayMac } },
          relations: ["gateway"],
      });
      findOrThrowNotFound(
          [sensor],
          () => !!sensor,
          `Sensor with macAddress '${sensorMac}' not found`
      );
      return sensor;
  }
  
  // Aggiorna un sensore
  async updateSensor(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    updatedFields: Partial<SensorDAO>
  ): Promise<SensorDAO> {
    const sensor = await this.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);

    // Se si vuole cambiare il macAddress, controlla duplicato
    if (updatedFields.macAddress && updatedFields.macAddress !== sensorMac) {
      const existing = await this.repo.findOne({ where: { macAddress: updatedFields.macAddress } });
      throwConflictIfFound(
        [existing],
        () => !!existing,
        `Sensor with MAC '${updatedFields.macAddress}' already exists`
      );
    }

    Object.assign(sensor, updatedFields);
    return this.repo.save(sensor);
  }

  // Elimina un sensore
  async deleteSensor(networkCode: string, gatewayMac: string, sensorMac: string): Promise<void> {
    const sensor = await this.getSensorByMacAddress(networkCode, gatewayMac, sensorMac);
    await this.repo.remove(sensor);
  }
}