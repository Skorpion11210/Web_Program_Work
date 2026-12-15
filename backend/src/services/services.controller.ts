import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ServicesService } from './services.service.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import { Query } from '@nestjs/common';
import { ServiceQueryDto } from './dto/service-query.dto.js';

@ApiTags('Услуги')
@Controller('services')
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) {}

    /*@ApiOperation({ summary: 'Список всех услуг (доступно всем)' })
    @Get()
    findAll() {
        return this.servicesService.findAll();
    }*/

    @ApiOperation({ summary: 'Список всех услуг (с поиском)' })
    @Get()
    findAll(@Query() query: ServiceQueryDto) {
        return this.servicesService.findAll(query);
    }

    @ApiOperation({ summary: 'Получение услуги по id' })
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.servicesService.findOne(id);
    }

    @ApiOperation({ summary: 'Добавление услуги (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Post()
    create(@Body() dto: CreateServiceDto) {
        return this.servicesService.create(dto);
    }

    @ApiOperation({ summary: 'Обновление услуги (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateServiceDto) {
        return this.servicesService.update(id, dto);
    }

    @ApiOperation({ summary: 'Удаление услуги (только админ)' })
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.Admin)
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.servicesService.remove(id);
    }
}