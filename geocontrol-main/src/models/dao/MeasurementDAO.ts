import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { SensorDAO } from "./SensorDAO"; // Assumi che esista un SensorDAO

@Entity("measurements")
export class MeasurementDAO {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "sensor_macAddress", nullable: false })
  sensorMacAddress: string;

  @Column({ name: "created_at", type: "datetime", nullable: false })
  createdAt: Date;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: false })
  value: number;

  @Column({ name: "is_outlier", default: false })
  isOutlier: boolean;

  // Relazione con il sensore
  @ManyToOne(() => SensorDAO, sensor => sensor.measurements, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
    })
  @JoinColumn({ name: "sensor_macAddress",
    referencedColumnName: "macAddress"  // Assumi che il campo corrispondente nel SensorDAO sia "macAddress"
   })
  sensor: SensorDAO;
}