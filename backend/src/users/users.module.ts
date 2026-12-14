import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersService } from './users.service.js';
import { User } from './user.model.js';
import { UsersController } from './users.controller.js'; 

@Module({
    imports: [SequelizeModule.forFeature([User])],
    controllers: [UsersController], 
    providers: [UsersService],
    exports: [UsersService],
})
export class UsersModule {}