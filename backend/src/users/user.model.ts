import { Column, DataType, DefaultScope, Model, Table, HasOne, HasMany } from 'sequelize-typescript';
import { Master } from '../masters/master.model.js';
import { Appointment } from '../appointments/appointment.model.js';
import { Role } from '../common/enums/role.enum.js';

@DefaultScope(() => ({
    attributes: { exclude: ['password'] }, 
}))
@Table({ tableName: 'users', timestamps: false })
export class User extends Model {
    @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
    declare id: number;

    @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
    declare username: string;

    @Column({ type: DataType.STRING(150), allowNull: false })
    declare password: string;

    @Column({ type: DataType.ENUM(...Object.values(Role)), allowNull: false, defaultValue: Role.Client })
    declare role: Role;

    @Column({ type: DataType.STRING(100), allowNull: false })
    declare name: string;

    @Column({ type: DataType.STRING(20) })
    declare phone: string;

    @Column({ type: DataType.STRING(100) })
    declare mail: string;

    @Column({ type: DataType.STRING(255) })
    declare avatar: string | null;

    @HasOne(() => Master)
    declare master_profile: Master | null;

    @HasMany(() => Appointment, 'client_id')
    declare appointments: Appointment[];
}