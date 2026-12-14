import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(100,{ message: 'Не более 100 символов' })
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    @MaxLength(20, { message: 'Телефон не может быть длиннее 20 символов' })
    phone?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsEmail({}, { message: 'Некорректный email' })
    mail?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    avatar?: string;
}