import { Column, DataType, Model, Table, BelongsToMany } from 'sequelize-typescript';
import { Master } from '../masters/master.model.js';
import { MasterService } from '../masters/master-service.model.js';

@Table({ tableName: 'services', timestamps: false })
export class Service extends Model {
    @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
    declare id: number;

    @Column({ type: DataType.STRING(100), allowNull: false })
    declare name: string;

    @Column({ type: DataType.INTEGER, allowNull: false })
    declare duration: number; 

    @Column({ type: DataType.TEXT })
    declare description: string;

    @Column({ 
        type: DataType.DECIMAL(10, 2), 
        allowNull: false,
        get(this: Service) {
            return Number(this.getDataValue('price'));
        }
    })
    declare price: number;

    @Column({ type: DataType.STRING(255) })
    declare image: string | null;

    @BelongsToMany(() => Master, () => MasterService)
    declare masters: Master[];
}