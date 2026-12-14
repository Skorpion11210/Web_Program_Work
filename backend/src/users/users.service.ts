import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'; // 
import { InjectModel } from '@nestjs/sequelize';
import { User } from './user.model.js';
import { UpdateRoleDto } from './dto/update-role.dto.js'; // 

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User)
        private readonly userModel: typeof User,
    ) {}

    async findById(id: number): Promise<User> {
        const user = await this.userModel.findByPk(id);
        if (!user) {
            throw new NotFoundException(`Пользователь с id=${id} не найден`);
        }
        return user;
    }

    findAll(): Promise<User[]> {
        return this.userModel.findAll({ order: [['id', 'ASC']] });
    }

    findByUsernameWithPassword(username: string): Promise<User | null> {
        return this.userModel.unscoped().findOne({ where: { username } });
    }

    async exists(username: string): Promise<boolean> {
        const count = await this.userModel.count({ where: { username } });
        return count > 0;
    }

    create(data: Partial<User>): Promise<User> {
        return this.userModel.create({ ...data });
    }

    async updateRole(currentUserId: number, id: number, dto: UpdateRoleDto): Promise<User> {
        if (currentUserId === id) {
            throw new BadRequestException('Нельзя изменить роль самому себе');
        }

        const user = await this.findById(id);
        user.role = dto.role;
        await user.save();

        return user;
    }
}