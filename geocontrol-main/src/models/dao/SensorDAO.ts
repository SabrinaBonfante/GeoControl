import { Entity, PrimaryColumn, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { GatewayDAO } from "./GatewayDAO";
import {MeasurementDAO } from "./MeasurementDAO";

@Entity("sensors")
export class SensorDAO {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, nullable: false })
  macAddress: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true })
  variable?: string;

  @Column({ nullable:  true })
  unit?: string;

  @Column({ nullable: false })
  gatewayMacAddress: string;

  //Relazione Gateway-Sensor
  @ManyToOne(() => GatewayDAO, (gateway) => gateway.sensors, {    //più sensori possono essere associati a un gateway
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  })
  @JoinColumn({name:"gatewayMacAddress", referencedColumnName: "macAddress"})
  gateway: GatewayDAO;

  //Relazione Measurment-Sensor
  @OneToMany(() => MeasurementDAO, (measurement) => measurement.sensor,{ cascade: true })
  measurements: MeasurementDAO[];
}