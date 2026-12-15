import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ServiceQueryDto {
    @ApiPropertyOptional({ description: 'Поиск по названию услуги' })
    @IsOptional()
    @IsString()
    search?: string;
}