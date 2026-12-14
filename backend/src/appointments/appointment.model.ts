import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { User } from '../users/user.model.js';
import { Master } from '../masters/master.model.js';
import { Service } from '../services/service.model.js';

export enum AppointmentStatus {
    Active = 'active',
    Completed = 'completed',
    Cancelled = 'cancelled',
}

@Table({ tableName: 'appointments', timestamps: false })
export class Appointment extends Model {
    @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
    declare id: number;

    @ForeignKey(() => Master)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare master_id: number;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare client_id: number;

    @ForeignKey(() => Service)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare service_id: number;

    @Column({ type: DataType.DATE, allowNull: false })
    declare start_time: Date;

    @Column({ type: DataType.DATE, allowNull: false })
    declare end_time: Date;

    @Column({ type: DataType.ENUM(...Object.values(AppointmentStatus)), defaultValue: AppointmentStatus.Active })
    declare status: AppointmentStatus;

    @BelongsTo(() => Master)
    declare master: Master | null;

    @BelongsTo(() => User, 'client_id')
    declare client: User | null;

    @BelongsTo(() => Service)
    declare service: Service | null;
}