import { Entity, Column, OneToMany, ManyToOne, JoinColumn, PrimaryGeneratedColumn } from "typeorm";
import { NetworkDAO } from "./NetworkDAO";
import { SensorDAO } from "./SensorDAO";

@Entity("gateways")
export class GatewayDAO {

  @PrimaryGeneratedColumn()
    id: number;

  @Column({ name: "macAddress", length: 17, unique: true})
  macAddress: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ name: "network_code", nullable: false })
  networkCode: string;

  @OneToMany(() => SensorDAO, sensor => sensor.gateway,{cascade: true})
  sensors: SensorDAO[];

  @ManyToOne(() => NetworkDAO, network => network.gateways, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
    })
  @JoinColumn({ name: "network_code", referencedColumnName: "code", })
  network: NetworkDAO;
  
}