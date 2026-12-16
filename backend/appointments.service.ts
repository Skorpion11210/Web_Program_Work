import { BadRequestException, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Appointment, AppointmentStatus } from './appointment.model.js';
import { Master } from '../masters/master.model.js';
import { Service } from '../services/service.model.js';
import { MasterService } from '../masters/master-service.model.js';
import { User } from '../users/user.model.js';
import { MasterSchedule } from '../schedules/schedule.model.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { Role } from '../common/enums/role.enum.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { Sequelize } from 'sequelize-typescript';

@Injectable()
export class AppointmentsService {
    constructor(
        @InjectModel(Appointment)
        private readonly appointmentModel: typeof Appointment,
        @InjectModel(Master)
        private readonly masterModel: typeof Master,
        @InjectModel(Service)
        private readonly serviceModel: typeof Service,
        @InjectModel(MasterService)
        private readonly masterServiceModel: typeof MasterService,
        @InjectModel(User)
        private readonly userModel: typeof User,
        @InjectModel(MasterSchedule)
        private readonly scheduleModel: typeof MasterSchedule,
        private readonly sequelize: Sequelize,
    ) {}

    // Создание записи
    async create(clientId: number, dto: CreateAppointmentDto): Promise<Appointment> {
        // 1. Проверяем, существует ли мастер и услуга
        const master = await this.masterModel.findByPk(dto.master_id);
        if (!master) throw new NotFoundException('Мастер не найден');

        const service = await this.serviceModel.findByPk(dto.service_id);
        if (!service) throw new NotFoundException('Услуга не найдена');

        // 2. Проверяем, оказывает ли мастер эту услугу
        const canDo = await this.masterServiceModel.findOne({
            where: { master_id: dto.master_id, service_id: dto.service_id }
        });
        if (!canDo) throw new BadRequestException('Этот мастер не оказывает данную услугу');

        // 3. Рассчитываем время начала и конца
        const startTime = new Date(dto.start_time);
        if (startTime < new Date()) {
            throw new BadRequestException('Нельзя записаться на прошедшее время');
        }

        // Прибавляем длительность услуги (в минутах) к времени начала
        const endTime = new Date(startTime.getTime() + service.duration * 60000);

        // Локальная дата и время для сравнения с графиком мастера
        const localYear = startTime.getFullYear();
        const localMonth = String(startTime.getMonth() + 1).padStart(2, '0');
        const localDay = String(startTime.getDate()).padStart(2, '0');
        const workDateStr = `${localYear}-${localMonth}-${localDay}`;

        const startH = String(startTime.getHours()).padStart(2, '0');
        const startM = String(startTime.getMinutes()).padStart(2, '0');
        const startS = String(startTime.getSeconds()).padStart(2, '0');
        const localStartTimeStr = `${startH}:${startM}:${startS}`;

        const endH = String(endTime.getHours()).padStart(2, '0');
        const endM = String(endTime.getMinutes()).padStart(2, '0');
        const endS = String(endTime.getSeconds()).padStart(2, '0');
        const localEndTimeStr = `${endH}:${endM}:${endS}`;

        // 4. Транзакция с блокировкой строки смены мастера
        return this.sequelize.transaction(async (t) => {
            // Блокируем смену мастера на этот день до конца транзакции
            const schedule = await this.scheduleModel.findOne({
                where: {
                    master_id: dto.master_id,
                    work_date: workDateStr
                },
                transaction: t,
                lock: t.LOCK.UPDATE, // Row-Level Lock
            });

            if (!schedule) {
                throw new BadRequestException('Мастер не работает в этот день');
            }

            // Проверяем, что запись целиком помещается в рабочую смену
            if (localStartTimeStr < schedule.start_time || localEndTimeStr > schedule.end_time) {
                throw new BadRequestException(
                    `Мастер работает только с ${schedule.start_time} до ${schedule.end_time}`
                );
            }

            // 5. ГЛАВНАЯ ПРОВЕРКА: пересечение времени с другими записями
            const overlapping = await this.appointmentModel.findOne({
                where: {
                    master_id: dto.master_id,
                    status: { [Op.ne]: AppointmentStatus.Cancelled },
                    start_time: { [Op.lt]: endTime },
                    end_time: { [Op.gt]: startTime },
                },
                transaction: t,
            });

            if (overlapping) {
                throw new BadRequestException('У мастера уже есть запись на это время. Выберите другое время.');
            }

            // 6. Если всё ок — создаем запись внутри транзакции
            return this.appointmentModel.create({
                client_id: clientId,
                master_id: dto.master_id,
                service_id: dto.service_id,
                start_time: startTime,
                end_time: endTime,
                status: AppointmentStatus.Active,
            }, { transaction: t });
        });
    }

    findAll(): Promise<Appointment[]> {
        return this.appointmentModel.findAll({
            include: [
                { model: User, as: 'client', attributes: ['id', 'name', 'phone'] },
                { model: Master, include: [{ model: User, attributes: ['name'] }] },
                { model: Service, attributes: ['id', 'name', 'duration'] }
            ],
            order: [['start_time', 'ASC']],
        });
    }

    findByClient(clientId: number): Promise<Appointment[]> {
        return this.appointmentModel.findAll({
            where: { client_id: clientId },
            include: [{ model: Service }, { model: Master, include: [{ model: User }] }],
            order: [['start_time', 'DESC']],
        });
    }

    async findScheduleByUserId(userId: number): Promise<Appointment[]> {
        const master = await this.masterModel.findOne({ where: { user_id: userId } });
        if (!master) {
            throw new NotFoundException('Профиль мастера для этого пользователя не найден');
        }

        return this.appointmentModel.findAll({
            where: { master_id: master.id },
            include: [{ model: Service }, { model: User, as: 'client', attributes: ['name', 'phone'] }],
            order: [['start_time', 'ASC']],
        });
    }

    async updateStatus(user: JwtPayload, id: number, dto: UpdateStatusDto): Promise<Appointment> {
        const appointment = await this.appointmentModel.findByPk(id);
        if (!appointment) throw new NotFoundException('Запись не найдена');

        if (user.role !== Role.Admin) {
            if (user.role === Role.Client) {
                if (appointment.client_id !== user.sub) {
                    throw new ForbiddenException('Вы не можете изменять чужую запись');
                }
                if (dto.status !== AppointmentStatus.Cancelled) {
                    throw new BadRequestException('Клиент может только отменить запись');
                }
            }
            else if (user.role === Role.Master) {
                const master = await this.masterModel.findOne({ where: { user_id: user.sub } });
                if (!master || appointment.master_id !== master.id) {
                    throw new ForbiddenException('Вы не можете изменять чужую запись');
                }
            }
            else {
                throw new ForbiddenException('Недостаточно прав для этого действия');
            }
        }

        appointment.status = dto.status;
        await appointment.save();
        return appointment;
    }

    // Получить только занятые интервалы времени мастера на конкретную дату
    async getBusySlots(masterId: number, date: string): Promise<Appointment[]> {
        // Создаем границы дня (с 00:00:00 до 23:59:59)
        const startOfDay = new Date(`${date}T00:00:00`);
        const endOfDay = new Date(`${date}T23:59:59`);

        return this.appointmentModel.findAll({
            where: {
                master_id: masterId,
                status: { [Op.ne]: AppointmentStatus.Cancelled }, // Отмененные не считаем
                start_time: { [Op.between]: [startOfDay, endOfDay] }
            },
            attributes: ['start_time', 'end_time'], // Отдаем только время, без имен клиентов
        });
    }
}