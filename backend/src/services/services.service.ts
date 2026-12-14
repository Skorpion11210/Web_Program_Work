import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Service } from './service.model.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { UploadService } from '../upload/upload.service.js';

@Injectable()
export class ServicesService {
    constructor(
        @InjectModel(Service)
        private readonly serviceModel: typeof Service,
        private readonly uploadService: UploadService
    ) {}

    findAll(): Promise<Service[]> {
        return this.serviceModel.findAll({ order: [['id', 'ASC']] });
    }

    async findOne(id: number): Promise<Service> {
        const service = await this.serviceModel.findByPk(id);
        if (!service) {
            throw new NotFoundException(`Услуга с id=${id} не найдена`);
        }
        return service;
    }

    create(dto: CreateServiceDto): Promise<Service> {
        return this.serviceModel.create({ ...dto });
    }

    async update(id: number, dto: UpdateServiceDto): Promise<Service> {
        const service = await this.findOne(id);
        const oldImage = service.image; // Запоминаем старую картинку
        
        await service.update({ ...dto });

        // Если картинка изменилась (и старая существует) — удаляем старый файл
        if (dto.image !== undefined && oldImage && oldImage !== dto.image) {
            await this.uploadService.removeImage(oldImage);
        }

        return service;
    }

    async remove(id: number): Promise<{ message: string }> {
        const service = await this.findOne(id);
        
        // Удаляем картинку с диска перед удалением записи из БД
        if (service.image) {
            await this.uploadService.removeImage(service.image);
        }

        await service.destroy();
        return { message: `Услуга с id=${id} удалена` };
    }
}