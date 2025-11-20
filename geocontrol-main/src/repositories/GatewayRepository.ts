import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "../models/dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import { NetworkRepository } from "./NetworkRepository";


export class GatewayRepository {
  private repo: Repository<GatewayDAO>;
  private networkRepo: Repository<NetworkDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(GatewayDAO);
    this.networkRepo = AppDataSource.getRepository(NetworkDAO);
  }

  
  async getAllGateways(networkCode: string): Promise<GatewayDAO[]> {
    const network = await this.networkRepo.findOne({
      where: { code: networkCode },
    });
    findOrThrowNotFound(
      [network],
      () => !!network,
      `Network with code '${networkCode}' not found`
    );
    return this.repo.find({
      where: { networkCode },
      relations: ["sensors"]
    });
  }

  /*async getGateway(networkCode: string, macAddress: string): Promise<GatewayDAO> {
    const network = await this.networkRepo.findOne({
      where: { code: networkCode },
    });
    return findOrThrowNotFound(
      await this.repo.find({
        where: { networkCode, macAddress: macAddress },
        relations: ["sensors"]
      }),
      () => true,
      `Gateway with MAC '${macAddress}' in network '${networkCode}' not found`
    );
  }*/
  async getGateway(networkCode: string, macAddress: string): Promise<GatewayDAO> {
  // Verifica che la rete esista
  const network = await this.networkRepo.findOne({ where: { code: networkCode } });
  findOrThrowNotFound(
    [network],
    () => !!network,
    `Network with code '${networkCode}' not found`
  );

  // Verifica che il gateway esista per la rete specificata
  const gateway = await this.repo.findOne({
    where: { macAddress: macAddress, networkCode },
    relations: ["sensors"],
    });
    findOrThrowNotFound(
        [gateway],
        () => !!gateway,
        `Gateway with MAC '${macAddress}' not found in network '${networkCode}'`
    );
    return gateway;
}

  async createGateway(network: NetworkDAO, macAddress: string, name?: string, description?: string): Promise<GatewayDAO> {
    throwConflictIfFound(
      await this.repo.find({ where: { macAddress: macAddress } }),
      () => true,
      `Gateway with MAC '${macAddress}' already exists`
    );
    // Check if the network exists
    findOrThrowNotFound(
      [network],
      () => !!network,
      `Network with code '${network.code}' not found`
    );

    return this.repo.save({
      macAddress: macAddress,
      name,
      description,
      network,
      network_id: network.id
    });
  }

  /*async updateGateway(networkCode: string, oldMacAddress: string, newMacAddress: string, name?: string, description?: string): Promise<GatewayDAO> {
    
    const gateway = await this.getGateway(networkCode, oldMacAddress);
    gateway.macAddress = newMacAddress ?? gateway.macAddress;
    gateway.name = name ?? gateway.name;
    gateway.description = description ?? gateway.description;
    return this.repo.save(gateway);
  }*/
  // Aggiorna un gateway
async updateGateway(
  networkCode: string,
  macAddress: string,
  updatedFields: Partial<GatewayDAO>
): Promise<GatewayDAO> {
  const gateway = await this.getGateway(networkCode, macAddress);

  // Se si vuole cambiare il macAddress, controlla duplicato
  if (
    updatedFields.macAddress &&
    updatedFields.macAddress !== macAddress
  ) {
    const existing = await this.repo.findOne({ where: { macAddress: updatedFields.macAddress, networkCode } });
    throwConflictIfFound(
      [existing],
      () => !!existing,
      `Gateway with MAC '${updatedFields.macAddress}' already exists`
    );
  }

  Object.assign(gateway, updatedFields);
  return this.repo.save(gateway);
}


  async deleteGateway(networkCode: string, macAddress: string): Promise<void> {
    await this.repo.remove(await this.getGateway(networkCode, macAddress));
  }
}