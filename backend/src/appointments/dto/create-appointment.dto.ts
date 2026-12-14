import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt } from 'class-validator';

export class CreateAppointmentDto {
    @ApiProperty({ example: 1 })
    @IsInt()
    master_id: number;

    @ApiProperty({ example: 1 })
    @IsInt()
    service_id: number;

    @ApiProperty({ example: '2026-12-10T14:00:00.000', description: 'Дата и время начала в локальном времени' })
    @IsDateString({}, { message: 'Некорректный формат даты и времени' })
    start_time: string;
}