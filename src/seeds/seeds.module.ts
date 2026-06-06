import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { BranchesModule } from '../branches/branches.module';
import { Branch } from '../branches/entities';
import { SystemConfigs } from '../common/configs';
import { Student } from '../students/entities';
import { StudentsModule } from '../students/students.module';
import { TransferRequest } from '../transfer-requests/entities';
import { User } from '../users/entities';
import { UsersModule } from '../users/users.module';
import { SeedsService } from './seeds.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Branch, Student, User, TransferRequest]),
    UsersModule,
    BranchesModule,
    StudentsModule,
    AuditLogsModule,
  ],
  providers: [SeedsService, SystemConfigs],
})
export class SeedsModule {}
