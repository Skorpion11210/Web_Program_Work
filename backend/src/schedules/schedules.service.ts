import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MasterSchedule } from './schedule.model.js';
import { Master } from '../masters/master.model.js';
import { User } from '../users/user.model.js';
import { CreateScheduleDto } from './dto/create-schedule.dto.js';

@Injectable()
export class SchedulesService {
    constructor(
        @InjectModel(MasterSchedule)
        private readonly scheduleModel: typeof MasterSchedule,
        @InjectModel(Master)
        private readonly masterModel: typeof Master,
    ) {}

    async create(dto: CreateScheduleDto): Promise<MasterSchedule> {
        // Проверяем, существует ли мастер
        const master = await this.masterModel.findByPk(dto.master_id);
        if (!master) throw new NotFoundException('Мастер не найден');

        // Проверка: время начала должно быть меньше времени окончания
        if (dto.start_time >= dto.end_time) {
            throw new BadRequestException('Время начала должно быть раньше времени окончания');
        }

        // Проверяем, нет ли уже смены на этот день у этого мастера
        const existing = await this.scheduleModel.findOne({
            where: { master_id: dto.master_id, work_date: dto.work_date }
        });
        if (existing) {
            throw new BadRequestException('У мастера уже есть смена на этот день');
        }

        return this.scheduleModel.create({ ...dto });
    }

    async findAll(): Promise<MasterSchedule[]> {
    return this.scheduleModel.findAll({
        include: [{
            model: Master,
            include: [{ model: User, attributes: ['id', 'name'] }],
        }],
        order:  [
            ['master_id', 'DESC'], 
            ['work_date', 'DESC'], 
        ],
    });
}

    // Получить график конкретного мастера
    async findByMaster(masterId: number): Promise<MasterSchedule[]> {
        return this.scheduleModel.findAll({
            where: { master_id: masterId },
            order: [['work_date', 'DESC']], // Сортируем по датам
        });
    }

    // Получить график текущего мастера (по токену)
    async findMySchedule(userId: number): Promise<MasterSchedule[]> {
        const master = await this.masterModel.findOne({ where: { user_id: userId } });
        if (!master) throw new NotFoundException('Профиль мастера не найден');
        
        return this.findByMaster(master.id);
    }

    // Удалить смену
    async remove(id: number): Promise<{ message: string }> {
        const schedule = await this.scheduleModel.findByPk(id);
        if (!schedule) throw new NotFoundException('Смена не найдена');
        
        await schedule.destroy();
        return { message: `Смена с id=${id} удалена` };
    }
}