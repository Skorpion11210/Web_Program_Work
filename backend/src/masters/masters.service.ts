import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Master } from './master.model.js';
import { MasterService } from './master-service.model.js';
import { User } from '../users/user.model.js';
import { Service } from '../services/service.model.js';
import { CreateMasterDto } from './dto/create-master.dto.js';
import { Role } from '../common/enums/role.enum.js';
import { UpdateMasterServicesDto } from './dto/update-master-services.dto.js';

@Injectable()
export class MastersService {
    constructor(
        @InjectModel(Master)
        private readonly masterModel: typeof Master,
        @InjectModel(MasterService)
        private readonly masterServiceModel: typeof MasterService,
        @InjectModel(User)
        private readonly userModel: typeof User,
        @InjectModel(Service)
        private readonly serviceModel: typeof Service,
    ) {}

    // Получить всех мастеров вместе с их пользователями и услугами
    async findAll(): Promise<Master[]> {
        return this.masterModel.findAll({
            include: [
                { model: User, attributes: ['id', 'name', 'phone', 'avatar'] },
                { model: Service, through: { attributes: [] } } // скрываем промежуточную таблицу в ответе
            ],
        });
    }

    // Создать профиль мастера
    async create(dto: CreateMasterDto): Promise<Master> {
        // 1. Проверяем, существует ли пользователь
        const user = await this.userModel.findByPk(dto.user_id);
        if (!user) throw new NotFoundException('Пользователь не найден');

        // 2. Проверяем, не создан ли уже профиль мастера для этого пользователя
        const existingMaster = await this.masterModel.findOne({ where: { user_id: dto.user_id } });
        if (existingMaster) throw new BadRequestException('Профиль мастера для этого пользователя уже существует');

        // 3. Меняем роль пользователя на 'master', если она другая
        if (user.role !== Role.Master) {
            await user.update({ role: Role.Master });
        }

        // 4. Создаем профиль мастера
        const master = await this.masterModel.create({ user_id: dto.user_id });

        // 5. Привязываем услуги (если они переданы)
        if (dto.service_ids && dto.service_ids.length > 0) {
            await this.updateServices(master.id, { service_ids: dto.service_ids });
        }

        return this.findOne(master.id);
    }

    // Получить одного мастера
    async findOne(id: number): Promise<Master> {
        const master = await this.masterModel.findByPk(id, {
            include: [
                { model: User, attributes: ['id', 'name', 'phone','avatar'] },
                { model: Service, through: { attributes: [] } }
            ],
        });
        if (!master) throw new NotFoundException(`Мастер с id=${id} не найден`);
        return master;
    }

    // Обновить список услуг мастера (удаляем старые связи, создаем новые)
    async updateServices(masterId: number, dto: UpdateMasterServicesDto): Promise<Master> {
        const master = await this.masterModel.findByPk(masterId);
        if (!master) throw new NotFoundException('Мастер не найден');

        // Удаляем старые связи
        await this.masterServiceModel.destroy({ where: { master_id: masterId } });

        // Создаем новые связи
        if (dto.service_ids && dto.service_ids.length > 0) {
            const links = dto.service_ids.map(serviceId => ({
                master_id: masterId,
                service_id: serviceId,
            }));
            await this.masterServiceModel.bulkCreate(links);
        }

        return this.findOne(masterId);
    }

    // Удалить мастера
        async remove(id: number): Promise<{ message: string }> {
        const master = await this.findOne(id);
        const userId = master.user_id; // Запоминаем ID пользователя перед удалением профиля

        await master.destroy(); // Удаляем запись мастера

        // Возвращаем пользователю роль клиента
        const user = await this.userModel.findByPk(userId);
        if (user) {
            user.role = Role.Client;
            await user.save();
        }

        return { message: `Мастер с id=${id} удален, пользователь переведен в клиенты` };
    }
}