import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { AuthModule } from '../auth/auth.module';
import { Branch } from '../branches/entities';
import { SystemConfigs } from '../common/configs';
import { AuthGuard, RolesGuard } from '../common/guards';
import { Student } from '../students/entities';
import { StudentsModule } from '../students/students.module';
import { User } from '../users/entities';
import { UsersModule } from '../users/users.module';
import { TransferRequest } from './entities';
import { TransferRequestsController } from './transfer-requests.controller';
import { TransferRequestsService } from './transfer-requests.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TransferRequest, Student, User, Branch]),
    UsersModule,
    StudentsModule,
    AuditLogsModule,
    AuthModule,
  ],
  controllers: [TransferRequestsController],
  providers: [
    TransferRequestsService,
    AuthGuard,
    RolesGuard,
    JwtService,
    SystemConfigs,
  ],
  exports: [TransferRequestsService, TypeOrmModule],
})
export class TransferRequestsModule {}
