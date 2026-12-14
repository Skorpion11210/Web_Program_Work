import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty } from 'class-validator';

export class CreateMasterDto {
    @ApiProperty({ description: 'ID пользователя, которого делаем мастером' })
    @IsInt()
    @IsNotEmpty()
    user_id: number;

    @ApiProperty({ description: 'Массив ID услуг, которые оказывает мастер', type: [Number] })
    @IsArray()
    @IsInt({ each: true })
    service_ids: number[];
}