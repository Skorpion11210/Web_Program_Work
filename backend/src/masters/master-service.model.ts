import { Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { Master } from './master.model.js';
import { Service } from '../services/service.model.js';

@Table({ tableName: 'master_services', timestamps: false })
export class MasterService extends Model {
    @ForeignKey(() => Master)
    @Column({ type: DataType.INTEGER, primaryKey: true })
    declare master_id: number;

    @ForeignKey(() => Service)
    @Column({ type: DataType.INTEGER, primaryKey: true })
    declare service_id: number;
}