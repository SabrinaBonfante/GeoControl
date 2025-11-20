import { AppDataSource } from "@database";
import { Repository } from "typeorm";
import { NetworkDAO } from "@dao/NetworkDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";


export class NetworkRepository {
  private repo: Repository<NetworkDAO>;

  constructor() {
    this.repo = AppDataSource.getRepository(NetworkDAO);
  }

  
  getAllNetworks(): Promise<NetworkDAO[]> {
    return this.repo.find({
      relations: ["gateways","gateways.sensors"]
    });
  }

  async getNetworkByCode(code: string): Promise<NetworkDAO> {
    const networks = await this.repo.find({
      where: { code },
      relations: ["gateways","gateways.sensors"]
    });
    return findOrThrowNotFound(
      networks,
      () => true,
      `Network with code '${code}' not found`
    );
  }

  async createNetwork(code: string, name?: string, description?: string): Promise<NetworkDAO> {
    throwConflictIfFound(
      await this.repo.find({ where: { code } }),
      () => true,
      `Network with code '${code}' already exists`
    );

    return this.repo.save({
      code,
      name,
      description
    });
  }

  async updateNetwork(
  originalCode: string,
  data: { code?: string; name?: string; description?: string }
): Promise<NetworkDAO> {
  const network = await this.getNetworkByCode(originalCode);
  if (data.code && data.code !== originalCode){
    throwConflictIfFound(
      await this.repo.find({ where: { code: data.code } }),
      () => true,
      `Network with code '${data.code}' already exists`
    );


  }
  
  
  network.code = data.code ?? network.code;
  network.name = data.name ?? network.name;
  network.description = data.description ?? network.description;
  return this.repo.save(network);
}

  async deleteNetwork(code: string): Promise<void> {
    await this.repo.remove(await this.getNetworkByCode(code));
  }
}