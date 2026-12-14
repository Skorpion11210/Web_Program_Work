import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { UpdateProfileDto} from './dto/update-profile.dto.js';
import { LoginDto } from './dto/login.dto.js';
import type { JwtPayload } from './interfaces/jwt-payload.interface.js';
import { User } from '../users/user.model.js';
import { UploadService } from '../upload/upload.service.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly uploadService: UploadService,
    ) {}

    // Регистрация
    async register(dto: RegisterDto) {
        if (await this.usersService.exists(dto.username)) {
            throw new ConflictException('Пользователь с таким логином уже существует');
        }

        // Хеширование пароля. 10 — «стоимость» (количество раундов = 2^10)
        const passwordHash = await bcrypt.hash(dto.password, 10);

        const user = await this.usersService.create({
            ...dto,
            password: passwordHash,
        });

        // Повторно получаем пользователя, чтобы в ответ не попал хеш пароля
        return this.usersService.findById(user.id);
    }

    // Вход
    async login(dto: LoginDto) {
        const user = await this.usersService.findByUsernameWithPassword(dto.username);

        // Одинаковое сообщение для «нет такого логина» и «неверный пароль»,
        // чтобы злоумышленник не мог узнать, какие логины существуют
        if (!user || !(await bcrypt.compare(dto.password, user.password))) {
            throw new UnauthorizedException('Неверный логин или пароль');
        }

        const payload: JwtPayload = {
            sub: user.id,
            username: user.username,
            role: user.role,
        };

        return {
            access_token: await this.jwtService.signAsync(payload),
        };
    }

    async updateProfile(userId: number, dto: UpdateProfileDto): Promise<User> {
        const user = await this.usersService.findById(userId);
        const oldAvatar = user.avatar; // Запоминаем старый аватар
        
        if (dto.name !== undefined) user.name = dto.name;
        if (dto.phone !== undefined) user.phone = dto.phone;
        if (dto.mail !== undefined) user.mail = dto.mail;
        if (dto.avatar !== undefined) user.avatar = dto.avatar;
        
        await user.save();

        // Если аватарка изменилась — удаляем старый файл
        if (dto.avatar !== undefined && oldAvatar && oldAvatar !== dto.avatar) {
            await this.uploadService.removeImage(oldAvatar);
        }

        return user;
    }
}
