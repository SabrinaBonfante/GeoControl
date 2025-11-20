import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements, Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Stats as StatsDTO } from "@dto/Stats";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { mapMeasurementDAOToDTO, mapStatsToDTO } from "@services/mapperService";

/**
 * Recupera tutte le misurazioni e statistiche per una rete specifica raggruppate per sensore con statistiche
 * GET /networks/{networkCode}/measurements
 */
export async function getMeasurementsByNetwork(
    networkCode: string,
    startDate?: string,
    endDate?: string,
    sensorMacs?: string[]   // ← Aggiungi parametro sensorMacs
): Promise<MeasurementsDTO[]> {
    const repo = new MeasurementRepository();

    // Passa sensorMacs al repository
    const measurementsWithStats: Measurements[] = await repo.getMeasurementsWithStatsByNetworkCode(
        networkCode, 
        startDate, 
        endDate,
        sensorMacs
    );

    // Mappa i DAO in DTO per ogni gruppo di misurazioni
    const result: MeasurementsDTO[] = [];

    measurementsWithStats.forEach(m => {
    const obj: any = { sensorMacAddress: m.sensorMacAddress };

    if (Array.isArray(m.measurements) && m.measurements.length > 0) {
        obj.measurements = m.measurements.map(mapMeasurementDAOToDTO);
    }
    if (m.stats) {
        obj.stats = mapStatsToDTO(m.stats);
    }

    result.push(obj);
});

    return result;
}
/**
 * Recupera solo le statistiche per una rete specifica
 * GET /networks/{networkCode}/stats
 */
export async function getStatsByNetwork(
    networkCode: string,
    startDate?: string,
    endDate?: string,
    sensorMacs?: string[] 
): Promise<MeasurementsDTO[]> {  // Cambiato il tipo di ritorno
    const repo = new MeasurementRepository();
    const statsWithMac = await repo.getStatsByNetworkCode(networkCode, startDate, endDate, sensorMacs);

    // Mappa le statistiche in DTO
    return statsWithMac.map(s => {
    const obj: any = { sensorMacAddress: s.sensorMacAddress };
    if (s.stats) {
        obj.stats = mapStatsToDTO(s.stats);
    }
    return obj;
});
}

/**
 * Recupera solo le misurazioni contrassegnate come outlier per una rete specifica
 * GET /networks/{networkCode}/outliers
 */
/**
 * Recupera solo le misurazioni contrassegnate come outlier per una rete specifica
 * GET /networks/{networkCode}/outliers
 */
export async function getOutliersByNetwork(
    networkCode: string,
    startDate?: string,
    endDate?: string,
    sensorMacs?: string[] 
): Promise<MeasurementsDTO[]> {
    const repo = new MeasurementRepository();

    // 1. Ottieni direttamente gli outlier dal repository
    const outlierMeasurements = await repo.findOutlierByNetworkCode(
        networkCode, 
        startDate, 
        endDate,
        sensorMacs
    );

    // 2. Raggruppa gli outlier per sensore
    const groupedBySensor: Record<string, MeasurementDTO[]> = {};
    outlierMeasurements.forEach(m => {
        if (!groupedBySensor[m.sensorMacAddress]) {
            groupedBySensor[m.sensorMacAddress] = [];
        }
        groupedBySensor[m.sensorMacAddress].push(mapMeasurementDAOToDTO(m));
    });

    // 3. Ottieni statistiche per i sensori con outlier
    const sensorsWithOutliers = Object.keys(groupedBySensor);
    const statsPromises = sensorsWithOutliers.map(sensorMac =>
        repo.getStatsBySensorMac(sensorMac, networkCode, null, startDate, endDate, true)
    );
    
    const statsResults = await Promise.all(statsPromises);
    
    // 4. Crea dizionario statistiche per sensori con outlier
    const statsBySensorMac: Record<string, any> = {};
    sensorsWithOutliers.forEach((mac, index) => {
        statsBySensorMac[mac] = statsResults[index].stats;
    });

    // 5. Ottieni tutti i sensori della rete specificata
    const networkSensors = await repo.findAllSensorIdOfAllMesauments(networkCode);
    
    // 6. Aggiungi sensori senza outlier
    networkSensors.forEach(sensorMacAddress => {
        if (!groupedBySensor[sensorMacAddress]) {
            groupedBySensor[sensorMacAddress] = [];
        }
    });

    // 7. Filtra per sensorMacs se specificato
    if (sensorMacs && sensorMacs.length > 0) {
        Object.keys(groupedBySensor).forEach(mac => {
            if (!sensorMacs.includes(mac)) {
                delete groupedBySensor[mac];
            }
        });
    }

    // 8. Costruisci array di risultato
    return Object.entries(groupedBySensor).map(([sensorMac, measurements]) => {
        const obj: any = { sensorMacAddress: sensorMac };
        if (measurements.length > 0) {
            obj.measurements = measurements;
        }
        if (statsBySensorMac[sensorMac]) {
            obj.stats = mapStatsToDTO(statsBySensorMac[sensorMac]);
        }
        return obj;
    });
}


/**
 * Salva nuove misurazioni per un sensore specifico
 * POST /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements
 */
/**
 * Salva nuove misurazioni per un sensore specifico
 * POST /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/measurements
 */
export async function createMeasurement(
    networkCode: string,
    gatewayMac: string,
    sensorMac: string,
    measurements: MeasurementDTO[]  // Accetta solo array di misurazioni
): Promise<MeasurementDTO[]> {
    const repo = new MeasurementRepository();
    const savedMeasurements: MeasurementDTO[] = [];

    console.log("Received measurements:", JSON.stringify(measurements, null, 2));

    // Verifica che l'input sia un array
    if (!Array.isArray(measurements)) {
        throw new Error("Expected an array of measurements");
    }

    // Processa ogni misurazione nell'array
    for (const measurement of measurements) {
        // Validazione
        if (measurement.value === undefined || measurement.value === null) {
            throw new Error("Measurement value is required and cannot be null");
        }

        // Gestione robusta di createdAt
        let createdAt: string;

        if (!measurement.createdAt) {
            createdAt = new Date().toISOString();
        } else if (measurement.createdAt instanceof Date) {
            createdAt = measurement.createdAt.toISOString();
        } else {
            createdAt = String(measurement.createdAt);
        }

        // Salva la misurazione passando tutti i parametri gerarchici
        const savedMeasurement = await repo.create(
            networkCode,
            gatewayMac,
            sensorMac,
            createdAt,
            measurement.value,
            measurement.isOutlier ?? false
        );

        // Aggiungi la misurazione salvata all'array di risultati
        savedMeasurements.push(mapMeasurementDAOToDTO(savedMeasurement));
    }

    return savedMeasurements;
}
/**
 * Recupera solo le misurazioni contrassegnate come outlier per un sensore specifico
 * GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/outliers
 */
export async function getOutliersBySensor(
    sensorMac: string,
    networkCode: string,
    gatewayMac: string,
    startDate?: string,
    endDate?: string
): Promise<MeasurementsDTO> {
    const repo = new MeasurementRepository();

    // Ottieni gli outlier
    const outliers = await repo.getOutliersBySensorMac(sensorMac, networkCode, gatewayMac, startDate, endDate);

    // Ottieni anche le statistiche calcolate su TUTTE le misurazioni (non solo outlier)
    // per avere statistiche statisticamente significative
    const stats = await repo.getStatsBySensorMac(sensorMac, networkCode, gatewayMac, startDate, endDate);

    return {
        sensorMacAddress: sensorMac,
        measurements: outliers.map(mapMeasurementDAOToDTO),
        stats: stats.stats
    };
}

/**
 * Recupera solo le statistiche per un sensore specifico
 * GET /networks/{networkCode}/gateways/{gatewayMac}/sensors/{sensorMac}/stats
 */
export async function getStatsBySensor(
    sensorMac: string,
    networkCode: string,
    gatewayMac: string,
    startDate?: string,
    endDate?: string
): Promise<StatsDTO> {
    const repo = new MeasurementRepository();
    return (await repo.getStatsBySensorMac(sensorMac, networkCode, gatewayMac, startDate, endDate)).stats;
}

export async function getMeasurementsBySensor(
    sensorMac: string,
    networkCode: string,
    gatewayMac: string,
    startDate?: string,
    endDate?: string
): Promise<MeasurementsDTO> {
    const repo = new MeasurementRepository();
    const result = await repo.getMeasurementsWithStatsBySensorMac(sensorMac, networkCode, gatewayMac, startDate, endDate);

    // Costruisci un MeasurementsDTO valido con controlli difensivi
    return {
        sensorMacAddress: sensorMac,
        measurements: Array.isArray(result?.measurements)
            ? result.measurements.map(mapMeasurementDAOToDTO)
            : [],
        stats: result?.stats
            ? mapStatsToDTO(result.stats)
            : mapStatsToDTO({
                mean: 0,
                variance: 0,
                upperThreshold: 0,
                lowerThreshold: 0,
                startDate: null,
                endDate: null
            })
    };
}