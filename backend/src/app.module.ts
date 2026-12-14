import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UploadModule } from './upload/upload.module.js';
import { ServicesModule } from './services/services.module.js';
import { MastersModule } from './masters/masters.module.js'; 
import { SchedulesModule } from './schedules/schedules.module.js'; 
import { AppointmentsModule } from './appointments/appointments.module.js'; 

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        SequelizeModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                dialect: config.get<'mysql' | 'postgres'>('DB_DIALECT', 'mysql'),
                host: config.get<string>('DB_HOST'),
                port: Number(config.get('DB_PORT')),
                username: config.get<string>('DB_USER'),
                password: config.get<string>('DB_PASSWORD'),
                database: config.get<string>('DB_NAME'),
                autoLoadModels: true,
                synchronize: true,
                logging: false,
                timezone: '+08:00', 
            }),
        }),
        
        UsersModule,
        AuthModule,
        UploadModule,
        ServicesModule,
        MastersModule,
        SchedulesModule,
        AppointmentsModule,
    ],
})
export class AppModule {}