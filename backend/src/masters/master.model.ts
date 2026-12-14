import { BelongsTo, Column, DataType, ForeignKey, Model, Table, HasMany, BelongsToMany } from 'sequelize-typescript';
import { User } from '../users/user.model.js';
import { Appointment } from '../appointments/appointment.model.js';
import { MasterSchedule } from '../schedules/schedule.model.js';
import { Service } from '../services/service.model.js';
import { MasterService } from './master-service.model.js';

@Table({ tableName: 'masters', timestamps: false })
export class Master extends Model {
    @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
    declare id: number;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false, unique: true })
    declare user_id: number;

    // ДОБАВЛЕН | null
    @BelongsTo(() => User)
    declare user: User | null;

    @HasMany(() => MasterSchedule)
    declare schedules: MasterSchedule[];

    @HasMany(() => Appointment)
    declare appointments: Appointment[];

    @BelongsToMany(() => Service, () => MasterService)
    declare services: Service[];
}