import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength, IsEmail } from 'class-validator';

export class RegisterDto {
    @IsString()
    @MinLength(3, { message: 'Логин должен содержать не менее 3 символов' })
    @MaxLength(50, { message: 'Логин не может быть длиннее 50 символов' })
    username: string;

    @IsString()
    @MinLength(6, { message: 'Пароль должен содержать не менее 6 символов' })
    password: string;

    @IsString()
    @IsNotEmpty({ message: 'Укажите имя' })
    @MaxLength(100)
    name: string;

    @IsOptional()
    @IsString()
    @MaxLength(20, { message: 'Телефон не может быть длиннее 20 символов' })
    phone?: string;

    @IsEmail({}, { message: 'Некорректный формат email' })
    @IsOptional()
    mail?: string;
}
