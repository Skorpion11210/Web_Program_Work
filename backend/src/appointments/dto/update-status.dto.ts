import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { AppointmentStatus } from '../appointment.model.js';

export class UpdateStatusDto {
    @ApiProperty({ 
        enum: AppointmentStatus, 
        description: 'Новый статус записи',
        example: AppointmentStatus.Cancelled 
    })
    @IsEnum(AppointmentStatus, { message: 'Некорректный статус' })
    status: AppointmentStatus;
}