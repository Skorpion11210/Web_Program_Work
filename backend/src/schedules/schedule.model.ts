import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { Master } from '../masters/master.model.js';

@Table({ tableName: 'master_schedules', timestamps: false })
export class MasterSchedule extends Model {
    @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
    declare id: number;

    @ForeignKey(() => Master)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare master_id: number;

    @Column({ type: DataType.DATEONLY, allowNull: false })
    declare work_date: string;

    @Column({ type: DataType.TIME, allowNull: false })
    declare start_time: string;

    @Column({ type: DataType.TIME, allowNull: false })
    declare end_time: string;

    // ДОБАВЛЕН | null
    @BelongsTo(() => Master)
    declare master: Master | null;
}