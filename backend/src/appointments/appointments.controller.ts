import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { Query } from '@nestjs/common';

@ApiTags('Записи')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('appointments')
export class AppointmentsController {
    constructor(private readonly appointmentsService: AppointmentsService) {}

    @ApiOperation({ summary: 'Создать запись (Клиент или Админ)' })
    @UseGuards(RolesGuard)
    @Roles(Role.Client, Role.Admin)
    @Post()
    create(@CurrentUser() user: JwtPayload, @Body() dto: CreateAppointmentDto) {
        // Берем id клиента прямо из токена авторизации
        return this.appointmentsService.create(user.sub, dto);
    }

    @ApiOperation({ summary: 'Все записи в салоне (Только Админ)' })
    @UseGuards(RolesGuard)
    @Roles(Role.Admin)
    @Get()
    findAll() {
        return this.appointmentsService.findAll();
    }

    @ApiOperation({ summary: 'Мои записи (Для клиента)' })
    @Get('my')
    findMy(@CurrentUser() user: JwtPayload) {
        return this.appointmentsService.findByClient(user.sub);
    }

    @ApiOperation({ summary: 'Получить занятые слоты мастера на дату (доступно всем)' })
    @Get('master/:masterId/busy')
    getBusySlots(
        @Param('masterId', ParseIntPipe) masterId: number,
        @Query('date') date: string
    ) {
        return this.appointmentsService.getBusySlots(masterId, date);
    }

    @ApiOperation({ summary: 'Мое расписание (Для мастера)' })
    @UseGuards(RolesGuard)
    @Roles(Role.Master)
    @Get('master-schedule')
    findMasterSchedule(@CurrentUser() user: JwtPayload) {
        // Передаем ID пользователя (user.sub), а сервис сам найдет ID мастера
        return this.appointmentsService.findScheduleByUserId(user.sub); 
    }

    @ApiOperation({ summary: 'Изменить статус записи (Отменить/Завершить)' })
    @Patch(':id/status')
    updateStatus(
        @CurrentUser() user: JwtPayload,
        @Param('id', ParseIntPipe) id: number, 
        @Body() dto: UpdateStatusDto
    ) {
        return this.appointmentsService.updateStatus(user, id, dto);
    }
    
    
}