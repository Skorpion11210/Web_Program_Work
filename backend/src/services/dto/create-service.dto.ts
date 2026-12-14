import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength, Min } from 'class-validator';

export class CreateServiceDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty({ message: 'Название не должно быть пустым' })
    @MaxLength(100)
    name: string;

    @ApiProperty({ example: 60, description: 'Длительность в минутах' })
    @IsInt()
    @Min(1, { message: 'Длительность должна быть больше 0' })
    duration: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ example: 1500.50 })
    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive({ message: 'Цена должна быть больше 0' })
    price: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    image?: string;
}