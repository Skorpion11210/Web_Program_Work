import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt } from 'class-validator';

export class UpdateMasterServicesDto {
    @ApiProperty({ type: [Number] })
    @IsArray()
    @IsInt({ each: true })
    service_ids: number[];
}