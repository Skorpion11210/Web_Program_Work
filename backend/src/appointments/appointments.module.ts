import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Appointment } from './appointment.model.js';
import { Master } from '../masters/master.model.js';
import { Service } from '../services/service.model.js';
import { MasterService } from '../masters/master-service.model.js';
import { User } from '../users/user.model.js';
import { MasterSchedule } from '../schedules/schedule.model.js'; 
import { AppointmentsService } from './appointments.service.js';
import { AppointmentsController } from './appointments.controller.js';

@Module({
    imports: [
        SequelizeModule.forFeature([
            Appointment, 
            Master, 
            Service, 
            MasterService, 
            User,
            MasterSchedule 
        ])
    ],
    controllers: [AppointmentsController],
    providers: [AppointmentsService],
})
export class AppointmentsModule {}