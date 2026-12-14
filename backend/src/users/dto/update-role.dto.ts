import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { Role } from '../../common/enums/role.enum.js';

export class UpdateRoleDto {
    @ApiProperty({ enum: Role, example: Role.Master })
    @IsEnum(Role, { message: `role должна быть одной из: ${Object.values(Role).join(', ')}` })
    role: Role;
}