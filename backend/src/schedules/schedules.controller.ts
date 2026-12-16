import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SchedulesService } from './schedules.service.js';
import { CreateScheduleDto } from './dto/create-schedule.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

@ApiTags('График работы')
@Controller('schedules')
export class SchedulesController {
    constructor(private readonly schedulesService: SchedulesService) {}

    @ApiOperation({ summary: 'Добавить смену мастеру (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Post()
    create(@Body() dto: CreateScheduleDto) {
        return this.schedulesService.create(dto);
    }

    @ApiOperation({ summary: 'Посмотреть график конкретного мастера (доступно всем)' })
    @Get('master/:masterId')
    findByMaster(@Param('masterId', ParseIntPipe) masterId: number) {
        return this.schedulesService.findByMaster(masterId);
    }

    @ApiOperation({ summary: 'Посмотреть свой график (для мастера)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Master)
    @Get('my')
    findMy(@CurrentUser() user: JwtPayload) {
        return this.schedulesService.findMySchedule(user.sub);
    }

    @ApiOperation({ summary: 'Удалить смену (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.schedulesService.remove(id);
    }

    @ApiOperation({ summary: 'Все смены салона (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Get()
    findAll() {
        return this.schedulesService.findAll();
}
}