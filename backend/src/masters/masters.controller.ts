import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MastersService } from './masters.service.js';
import { CreateMasterDto } from './dto/create-master.dto.js';
import { UpdateMasterServicesDto } from './dto/update-master-services.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';

@ApiTags('Мастера')
@Controller('masters')
export class MastersController {
    constructor(private readonly mastersService: MastersService) {}

    @ApiOperation({ summary: 'Список всех мастеров (доступно всем)' })
    @Get()
    findAll() {
        return this.mastersService.findAll();
    }

    @ApiOperation({ summary: 'Получение мастера по id' })
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.mastersService.findOne(id);
    }

    @ApiOperation({ summary: 'Назначить пользователя мастером (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Post()
    create(@Body() dto: CreateMasterDto) {
        return this.mastersService.create(dto);
    }

    @ApiOperation({ summary: 'Обновить услуги мастера (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Patch(':id/services')
    updateServices(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMasterServicesDto) {
        return this.mastersService.updateServices(id, dto);
    }

    @ApiOperation({ summary: 'Удалить профиль мастера (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.mastersService.remove(id);
    }
}