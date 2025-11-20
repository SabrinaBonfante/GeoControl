import { Entity, PrimaryColumn, Column, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { GatewayDAO } from "./GatewayDAO";

@Entity("networks")
export class NetworkDAO {
  

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true, type: "text" })
  description?: string;

  @OneToMany(() => GatewayDAO, gateway => gateway.network, { cascade: true })
  gateways?: GatewayDAO[];
}
