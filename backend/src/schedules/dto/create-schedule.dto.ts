import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateScheduleDto {
    @ApiProperty({ example: 1 })
    @IsInt()
    master_id: number;

    @ApiProperty({ example: '2026-12-10', description: 'Дата смены (YYYY-MM-DD)' })
    @IsDateString({}, { message: 'Некорректный формат даты' })
    work_date: string;

    @ApiProperty({ example: '09:00:00', description: 'Время начала смены' })
    @IsString()
    @Matches(/^([01]\d|2[0-3]):?([0-5]\d):?([0-5]\d)$/, { message: 'Время должно быть в формате HH:mm:ss' })
    start_time: string;

    @ApiProperty({ example: '18:00:00', description: 'Время окончания смены' })
    @IsString()
    @Matches(/^([01]\d|2[0-3]):?([0-5]\d):?([0-5]\d)$/, { message: 'Время должно быть в формате HH:mm:ss' })
    end_time: string;
}