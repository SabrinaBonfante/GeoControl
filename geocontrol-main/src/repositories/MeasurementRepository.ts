import { AppDataSource } from "@database";
import { Between, LessThanOrEqual, MoreThanOrEqual, Repository } from "typeorm";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { findOrThrowNotFound, throwConflictIfFound } from "@utils";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { SensorDAO } from "@models/dao/SensorDAO";
import { Measurements } from "@models/dto/Measurements";
import { Stats } from "@models/dto/Stats";
import { mapStatsToDTO } from "@services/mapperService";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";



dayjs.extend(utc);





export class MeasurementRepository {
    private repo: Repository<MeasurementDAO>;
    private sensorRepo: Repository<SensorDAO>;
    private networkRepo: Repository<NetworkDAO>;
    private gatewayRepo: Repository<GatewayDAO>;

    constructor() {
        this.repo = AppDataSource.getRepository(MeasurementDAO);
        this.sensorRepo = AppDataSource.getRepository(SensorDAO);
        this.networkRepo = AppDataSource.getRepository(NetworkDAO);
        this.gatewayRepo = AppDataSource.getRepository(GatewayDAO);

    }


    /**
     * Crea una nuova misurazione per un sensore
     * @throws ConflictError se esiste già una misurazione identica (stesso sensore e timestamp)
     */
    async create(
        networkCode: string,
        gatewayMac: string,
        sensorMac: string,
        createdAt: string,
        value: number,
        isOutlier: boolean
    ): Promise<MeasurementDAO> {
        // Controllo rete
        const network = await this.networkRepo.findOne({ where: { code: networkCode } });
        findOrThrowNotFound(
            [network],
            () => !!network,
            `Network with code '${networkCode}' does not exist`
        );
        // é il controllo sui gateway, scommentare dopo aver sistemato i test


        const gateway = await this.gatewayRepo.findOne({
            where: {
                macAddress: gatewayMac,
                network: { code: networkCode }
            }
        });
        findOrThrowNotFound(
            [gateway],
            () => !!gateway,
            `Gateway with MAC '${gatewayMac}' does not exist in network '${networkCode}'`
        );

        // Controllo sensore appartenente al gateway
        const sensor = await this.sensorRepo.findOne({
            where: {
                macAddress: sensorMac,
                gatewayMacAddress: gatewayMac
            }
        });
        findOrThrowNotFound(
            [sensor],
            () => !!sensor,
            `Sensor with MAC '${sensorMac}' does not exist in gateway '${gatewayMac}'`
        );

        // Una volta validata tutta la gerarchia, procedi con la creazione
        const measurement = new MeasurementDAO();
        measurement.sensorMacAddress = sensorMac;
        measurement.createdAt = new Date(createdAt);
        measurement.value = value;
        measurement.isOutlier = isOutlier;

        return await this.repo.save(measurement);
    }


    /**
     * Recupera tutte le misurazioni per un sensore specifico
     * con la possibilità di filtrare per intervallo di date.
     * @throws NotFoundError se il sensore non ha misurazioni
     */
    async findBySensorMac(
        sensorMacAddress: string,
        networkCode: string,
        gatewayMac: string,
        startDateStr?: string,
        endDateStr?: string
    ): Promise<MeasurementDAO[]> {
        const whereClause: any = { sensorMacAddress };

        const network = await this.networkRepo.findOne({ where: { code: networkCode } });
        findOrThrowNotFound(
            [network],
            () => !!network,
            `Network with code '${networkCode}' does not exist`
        );
        // é il controllo sui gateway, scommentare dopo aver sistemato i test


        const gateway = await this.gatewayRepo.findOne({
            where: {
                macAddress: gatewayMac,
                network: { code: networkCode }
            }
        });
        findOrThrowNotFound(
            [gateway],
            () => !!gateway,
            `Gateway with MAC '${gatewayMac}' does not exist in network '${networkCode}'`
        );

        // Controllo sensore appartenente al gateway
        const sensor = await this.sensorRepo.findOne({
            where: {
                macAddress: sensorMacAddress,
                gatewayMacAddress: gatewayMac
            }
        });
        findOrThrowNotFound(
            [sensor],
            () => !!sensor,
            `Sensor with MAC '${sensorMacAddress}' does not exist in gateway '${gatewayMac}'`
        );

        // Aggiornato per gestire anche una sola data
        if (startDateStr || endDateStr) {
            // Se c'è solo la data di inizio
            if (startDateStr && !endDateStr) {
                const startDate = dayjs.utc(startDateStr).toDate();
                whereClause.createdAt = MoreThanOrEqual(startDate);
            }
            // Se c'è solo la data di fine
            else if (!startDateStr && endDateStr) {
                const endDate = dayjs.utc(endDateStr).toDate();
                whereClause.createdAt = LessThanOrEqual(endDate);
            }
            // Se ci sono entrambe le date
            else if (startDateStr && endDateStr) {
                const startDate = dayjs.utc(startDateStr).toDate();
                const endDate = dayjs.utc(endDateStr).toDate();
                whereClause.createdAt = Between(startDate, endDate);
            }
        }

        const measurements = await this.repo.find({
            where: whereClause,
            order: { createdAt: 'DESC' }
        });

        return measurements;
    }

    /**
     * Recupera misurazioni per un sensore specifico con statistiche calcolate
     */
    async getMeasurementsWithStatsBySensorMac(
        sensorMacAddress: string,
        networkCode: string,
        gatewayMac: string,
        startDateStr?: string,
        endDateStr?: string,

    ): Promise<Measurements> {
        const measurementDAOs = await this.findBySensorMac(
            sensorMacAddress,
            networkCode,
            gatewayMac,
            startDateStr,
            endDateStr,

        );

        // Calcola le statistiche
        const calculatedStats = this.calculateStats(measurementDAOs, startDateStr, endDateStr);

        // Aggiorna dinamicamente il flag isOutlier per ogni misurazione
        const updatedMeasurements = measurementDAOs.map(m => {
            const isOutlierDynamically = m.value > calculatedStats.upperThreshold || m.value < calculatedStats.lowerThreshold;
            return {
                ...m, // Mantiene gli altri campi del DAO
                isOutlier: isOutlierDynamically // Sovrascrive o imposta isOutlier
            };
        });

        const ret: Measurements = {
            sensorMacAddress: sensorMacAddress,
            measurements: updatedMeasurements.map(m => ({ // Mappa i DAO aggiornati a MeasurementItem DTO
                createdAt: new Date(m.createdAt),
                value: m.value,
                isOutlier: m.isOutlier // Usa il valore di isOutlier aggiornato
            })),
            stats: mapStatsToDTO(calculatedStats) // Mappa le statistiche a StatsDTO
        };

        return ret;
    }

    async getStatsBySensorMac(
        sensorMacAddress: string,
        networkCode: string,
        gatewayMac: string,
        startDateStr?: string,
        endDateStr?: string,
        special_case: boolean = false
    ): Promise<Measurements> {
        // Questo metodo ora restituirà un oggetto Measurements
        // dove .stats è già un StatsDTO e le misurazioni (se incluse da getMeasurementsWithStatsBySensorMac)
        // avrebbero il flag isOutlier calcolato dinamicamente.
        // Per restituire SOLO le stats, il calcolo dinamico di isOutlier sulle singole misurazioni
        // non è strettamente necessario qui se non vengono restituite le misurazioni.
        // Tuttavia, per coerenza e per riutilizzare getMeasurementsWithStatsBySensorMac, lo manteniamo.
        let measurementsWithStatsObject;
        if (special_case) {
            const sensor = await this.sensorRepo.findOne({ where: { macAddress: sensorMacAddress } });
            const gatewaymac = sensor?.gatewayMacAddress ?? null;
            measurementsWithStatsObject = await this.getMeasurementsWithStatsBySensorMac(
                sensorMacAddress,
                networkCode,
                gatewaymac,
                startDateStr,
                endDateStr,

            );
        }
        else {

            measurementsWithStatsObject = await this.getMeasurementsWithStatsBySensorMac(
                sensorMacAddress,
                networkCode,
                gatewayMac,
                startDateStr,
                endDateStr,

            );
        }
        const ret: Measurements = {
            sensorMacAddress: measurementsWithStatsObject.sensorMacAddress,
            stats: measurementsWithStatsObject.stats // Questo è già il StatsDTO corretto
            // Il campo 'measurements' sarà undefined, il che è corretto per questo metodo.
        };

        return ret;
    }


    /**
     * Recupera solo le misurazioni contrassegnate come outlier per un sensore specifico
     * @throws NotFoundError se il sensore non ha outlier
     */
    async getOutliersBySensorMac(
        sensorMacAddress: string,
        networkCode: string,
        gatewayMac: string,
        startDateStr?: string,
        endDateStr?: string
    ): Promise<MeasurementDAO[]> {
        // 1. Recupera tutte le misurazioni per il sensore.
        const allMeasurements = await this.findBySensorMac(
            sensorMacAddress,
            networkCode,
            gatewayMac,
            startDateStr,
            endDateStr,

        );


        // 2. Calcola le statistiche sul set di dati corrente
        const calculatedStats = this.calculateStats(allMeasurements, startDateStr, endDateStr);

        // 3. Filtra le misurazioni che sono outlier dinamici
        const filteredOutliers = allMeasurements.filter(m =>
            m.value > calculatedStats.upperThreshold || m.value < calculatedStats.lowerThreshold
        );


        // 5. Mappa gli outlier filtrati per impostare isOutlier = true
        const dynamicOutliersWithFlagSet = filteredOutliers.map(outlier => ({
            ...outlier,
            isOutlier: true
        }));

        return dynamicOutliersWithFlagSet;
    }

    /**
     * Recupera tutte le misurazioni per tutti i sensori di una rete specifica
     * @throws NotFoundError se la rete non ha misurazioni
     */
    async findByNetworkCode(
        networkCode: string,
        startDateStr?: string,
        endDateStr?: string,
        sensorMacs?: string[]
    ): Promise<MeasurementDAO[]> {

        const sensor = await this.networkRepo.findOne({ where: { code: networkCode } });
        findOrThrowNotFound(
            [sensor],
            () => !!sensor,
            `Network with code  '${networkCode}' does not exist`
        );

        const queryBuilder = this.repo.createQueryBuilder("measurement")
            .innerJoin("measurement.sensor", "sensor")
            .innerJoin("sensor.gateway", "gateway")
            .innerJoin("gateway.network", "network")
            .where("network.code = :networkCode", { networkCode });

        // Usa dayjs per la conversione delle date
        // Aggiornato per gestire anche una sola data
        if (startDateStr && !endDateStr) {
            // Solo data di inizio
            const startDate = dayjs.utc(startDateStr).toDate();
            queryBuilder.andWhere("measurement.createdAt >= :startDate", { startDate });
        }
        else if (!startDateStr && endDateStr) {
            // Solo data di fine
            const endDate = dayjs.utc(endDateStr).toDate();
            queryBuilder.andWhere("measurement.createdAt <= :endDate", { endDate });
        }
        else if (startDateStr && endDateStr) {
            // Entrambe le date
            const startDate = dayjs.utc(startDateStr).toDate();
            const endDate = dayjs.utc(endDateStr).toDate();
            queryBuilder.andWhere("measurement.createdAt BETWEEN :startDate AND :endDate", {
                startDate,
                endDate
            });
        }

        queryBuilder.orderBy("measurement.createdAt", "DESC");

        const measurements = await queryBuilder.getMany();


        return measurements;
    }

 async findAllSensorIdOfAllMesauments(networkCode: string) {
    // Inizia dalla tabella dei sensori anziché dalle misurazioni
    const queryBuilder = this.sensorRepo.createQueryBuilder("sensor")
        .innerJoin("sensor.gateway", "gateway")
        .innerJoin("gateway.network", "network")
        .where("network.code = :networkCode", { networkCode })
        .select("DISTINCT sensor.macAddress", "sensorMacAddress");

    const sensorIds = await queryBuilder.getRawMany();
    return sensorIds.map(row => row.sensorMacAddress);
}


    /**
     * Recupera tutte le misurazioni con statistiche per tutti i sensori di una rete specifica
     */
    async getMeasurementsWithStatsByNetworkCode(
        networkCode: string,
        startDateStr?: string,
        endDateStr?: string,
        sensorMacs?: string[]
    ): Promise<Measurements[]> {
        const measurementsFromDB = await this.findByNetworkCode(
            networkCode,
            startDateStr,
            endDateStr,
        );

        // Raggruppa le misurazioni per sensore
        const groupedBySensor: Record<string, MeasurementDAO[]> = {};

        measurementsFromDB.forEach(m => {
            if (!groupedBySensor[m.sensorMacAddress]) {
                groupedBySensor[m.sensorMacAddress] = [];
            }
            groupedBySensor[m.sensorMacAddress].push(m);
        });

        let allId = await this.findAllSensorIdOfAllMesauments(networkCode);
        allId.forEach(id => {
            if (!groupedBySensor[id]) {
                groupedBySensor[id] = [];
            }
        }
        );

        let result: Measurements[] = [];
        // Process each sensor's measurements
        for (const [sensorMac, sensorMeasurementDAOs] of Object.entries(groupedBySensor)) {
            // Only include sensors that have measurements after filtering
            if (sensorMeasurementDAOs.length > 0) {
                // Calculate stats and add to results as before
                const calculatedStats = this.calculateStats(sensorMeasurementDAOs, startDateStr, endDateStr);

                // Add to result
                result.push({
                    sensorMacAddress: sensorMac,
                    measurements: sensorMeasurementDAOs.map(m => ({
                        ...m,
                        isOutlier: m.value > calculatedStats.upperThreshold || m.value < calculatedStats.lowerThreshold
                    })),
                    stats: calculatedStats
                });
            } else {
                // If no measurements, we will handle this later
               
                    result.push({
                        sensorMacAddress: sensorMac
                        
                    });
                
            }
        }

        if (sensorMacs && sensorMacs.length > 0) {
            // Filtra per mantenere solo i sensori richiesti
            result = result.filter(item => sensorMacs.includes(item.sensorMacAddress));
        }

        return result;
    }

    private async getValidSensorsInNetwork(networkCode: string): Promise<{ macAddress: string }[]> {
        return await this.sensorRepo.find({
            select: ["macAddress"],
            where: {
                gateway: {
                    network: {
                        code: networkCode
                    }
                }
            }
        });
    }
    /**
     * Recupera le statistiche per tutti i sensori di una rete specifica
     */
    async getStatsByNetworkCode(
        networkCode: string,
        startDateStr?: string,
        endDateStr?: string,
        sensorMacs?: string[]
    ): Promise<Measurements[]> {
        // 1. Recupera le misurazioni con filtri di data già applicati
        const measurements = await this.findByNetworkCode(
            networkCode,
            startDateStr,
            endDateStr
        );

        // 2. Pre-filtro per sensorMacs se specificato
        let filteredMeasurements = measurements;


        // 3. Raggruppa le misurazioni per sensore
        const groupedBySensor: Record<string, MeasurementDAO[]> = {};
        filteredMeasurements.forEach(m => {
            if (!groupedBySensor[m.sensorMacAddress]) {
                groupedBySensor[m.sensorMacAddress] = [];
            }
            groupedBySensor[m.sensorMacAddress].push(m);
        });

        // 4. Costruisci array di risultati solo per sensori con misurazioni
        let result: Measurements[] = [];
        for (const [sensorMac, sensorMeasurements] of Object.entries(groupedBySensor)) {
            if (sensorMeasurements.length > 0) {
                result.push({
                    sensorMacAddress: sensorMac,
                    stats: this.calculateStats(sensorMeasurements, startDateStr, endDateStr)
                });
            }else{
                result.push({
                    sensorMacAddress: sensorMac
                }
            );
            }
        }


        
            let allIds = await this.findAllSensorIdOfAllMesauments(networkCode);
            allIds.forEach(id => {
                if (!result.some(r => r.sensorMacAddress === id)) {
                    result.push({
                        sensorMacAddress: id,
                        
                    });
                }
            }
            );
        


        if (sensorMacs && sensorMacs.length > 0) {
            // Filtra per mantenere solo i sensori richiesti
            result = result.filter(item => sensorMacs.includes(item.sensorMacAddress));
        }

        return result;
    }
    /**
     * Recupera solo le misurazioni contrassegnate come outlier 
     * per tutti i sensori di una rete specifica
     * @throws NotFoundError se la rete non ha outlier
     */
    async findOutlierByNetworkCode(
        networkCode: string,
        startDateStr?: string,
        endDateStr?: string,
        sensorMacs?: string[]
    ): Promise<MeasurementDAO[]> {
        // 1. Recupera le misurazioni con filtri di data già applicati
        const allMeasurementsForNetwork = await this.findByNetworkCode(
            networkCode,
            startDateStr,
            endDateStr
        );

        if (allMeasurementsForNetwork.length === 0) {
            return []; // Nessuna misurazione, restituisci array vuoto
        }

        // 2. Pre-filtra per sensorMacs se specificato
        let filteredMeasurements = allMeasurementsForNetwork;


        // 3. Raggruppa per sensore
        const groupedBySensor: Record<string, MeasurementDAO[]> = {};
        filteredMeasurements.forEach(m => {
            if (!groupedBySensor[m.sensorMacAddress]) {
                groupedBySensor[m.sensorMacAddress] = [];
            }
            groupedBySensor[m.sensorMacAddress].push(m);
        });

        // 4. Calcola outlier per ogni sensore
        const outliers: MeasurementDAO[] = [];
        for (const [sensorMac, measurements] of Object.entries(groupedBySensor)) {
            if (measurements.length > 0) {
                const stats = this.calculateStats(measurements, startDateStr, endDateStr);
                const sensorOutliers = measurements.filter(m =>
                    m.value > stats.upperThreshold || m.value < stats.lowerThreshold
                );
                outliers.push(...sensorOutliers.map(o => ({ ...o, isOutlier: true })));
            }
        }
        
            
        

        

        // 5. Ordina per data (più recenti prima)
        // Cambia questa riga
        

        return outliers;
    }

    /**
     * Calcola le statistiche per un array di misurazioni
     * Implementa il calcolo di media, varianza e soglie
     */
    public calculateStats(
        measurements: MeasurementDAO[],
        startDatee?: string,
        endDatee?: string
    ): Stats {
        if (measurements.length === 0) {
            return {
                mean: 0,
                variance: 0,
                upperThreshold: 0,
                lowerThreshold: 0,
                startDate: startDatee ? new Date(startDatee) : null,
                endDate: endDatee ? new Date(endDatee) : null
            };
        }

        // Calcola la media
        const sum = measurements.reduce((acc, m) => acc + Number(m.value), 0);
        const mean = sum / measurements.length;

        // Calcola la varianza
        const squaredDiffs = measurements.map(m => Math.pow(Number(m.value) - mean, 2));
        const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / measurements.length;

        // Calcola le soglie (±2σ dalla media)
        const stdDev = Math.sqrt(variance);
        const upperThreshold = mean + 2 * stdDev;
        const lowerThreshold = mean - 2 * stdDev;

        // Trova la data più vecchia e più recente
        let startDate = measurements[0].createdAt;
        let endDate = measurements[0].createdAt;

        measurements.forEach(m => {
            if (m.createdAt < startDate) startDate = m.createdAt;
            if (m.createdAt > endDate) endDate = m.createdAt;
        });

    
        let tmp:Stats = {
            mean,
            variance,
            upperThreshold,
            lowerThreshold
        };

        if (startDatee){
            tmp.startDate = new Date(startDatee);
        }
        
        if (endDatee){
            tmp.endDate = new Date(endDatee);
        }
        return tmp;
    }
}