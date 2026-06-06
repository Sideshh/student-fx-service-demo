import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Branch } from '../branches/entities';
import { SystemConfigs } from '../common/configs';
import { AuthGuard, RolesGuard } from '../common/guards';
import { User } from '../users/entities';
import { UsersModule } from '../users/users.module';
import { Student } from './entities';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Student, Branch, User]),
    UsersModule,
    AuthModule,
  ],
  controllers: [StudentsController],
  providers: [StudentsService, AuthGuard, RolesGuard, JwtService, SystemConfigs],
  exports: [StudentsService, TypeOrmModule],
})
export class StudentsModule {}
