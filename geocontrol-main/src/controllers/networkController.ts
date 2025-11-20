import { Network as NetworkDTO } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";    
import { mapNetworkDAOToDTO } from "@services/mapperService";




export async function getAllNetworks(): Promise<NetworkDTO[]> {
  const networkRepo = new NetworkRepository(); // era sopra l'ho passato a tutte le funzioni all'interno altrimenti non potevo fare il mock
  const networks = await networkRepo.getAllNetworks();
  //se sostituisci con (networks ?? []).map(...) funziona perchè ti gestisce il caso in cui sia undifined
  return (networks ?? []).map(mapNetworkDAOToDTO);
}

export async function createNetwork(data: { code: string; name?: string; description?: string }): Promise<NetworkDTO> {
  const networkRepo = new NetworkRepository();
  const network = await networkRepo.createNetwork(data.code, data.name, data.description);
  return mapNetworkDAOToDTO(network);
}

export async function getNetwork(networkCode: string): Promise<NetworkDTO> {
  const networkRepo = new NetworkRepository();
  const network = await networkRepo.getNetworkByCode(networkCode);
  return mapNetworkDAOToDTO(network);
}

export async function updateNetwork(
  networkCode: string,
  data: { code?: string; name?: string; description?: string }
): Promise<NetworkDTO> {
  const networkRepo = new NetworkRepository();
  const network = await networkRepo.updateNetwork(networkCode, data);
  return mapNetworkDAOToDTO(network);
}

export async function deleteNetwork(networkCode: string): Promise<void> {
  const networkRepo = new NetworkRepository();
  return networkRepo.deleteNetwork(networkCode);
}