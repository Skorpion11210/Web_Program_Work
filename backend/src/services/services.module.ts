import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Service } from './service.model.js';
import { ServicesService } from './services.service.js';
import { ServicesController } from './services.controller.js';
import { UploadService } from '../upload/upload.service.js';
import { UploadModule } from '../upload/upload.module.js';

@Module({
    imports: [SequelizeModule.forFeature([Service]), UploadModule,],
    controllers: [ServicesController],
    providers: [ServicesService],
    exports: [ServicesService], 
})
export class ServicesModule {}