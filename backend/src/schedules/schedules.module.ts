import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MasterSchedule } from './schedule.model.js';
import { Master } from '../masters/master.model.js';
import { SchedulesService } from './schedules.service.js';
import { SchedulesController } from './schedules.controller.js';
import { User } from '../users/user.model.js';

@Module({
    imports: [SequelizeModule.forFeature([MasterSchedule, Master, User])],
    controllers: [SchedulesController],
    providers: [SchedulesService],
    exports: [SchedulesService],
})
export class SchedulesModule {}