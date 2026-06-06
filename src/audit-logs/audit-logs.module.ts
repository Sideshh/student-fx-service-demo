import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SystemConfigs } from '../common/configs';
import { AuthGuard } from '../common/guards';
import { User } from '../users/entities';
import { UsersModule } from '../users/users.module';
import { AuditLogsController } from './audit-logs.controller';
import { AuditLogsService } from './audit-logs.service';
import { AuditLog } from './entities';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog, User]), UsersModule, AuthModule],
  controllers: [AuditLogsController],
  providers: [AuditLogsService, AuthGuard, JwtService, SystemConfigs],
  exports: [AuditLogsService, TypeOrmModule],
})
export class AuditLogsModule {}
