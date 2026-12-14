import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Master } from './master.model.js';
import { MasterService } from './master-service.model.js';
import { User } from '../users/user.model.js';
import { Service } from '../services/service.model.js';
import { MastersService } from './masters.service.js';
import { MastersController } from './masters.controller.js';

@Module({
    imports: [
        SequelizeModule.forFeature([Master, MasterService, User, Service])
    ],
    controllers: [MastersController],
    providers: [MastersService],
    exports: [MastersService],
})
export class MastersModule {}