import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SystemConfigs } from '../common/configs';
import { AuthGuard, RolesGuard } from '../common/guards';
import { User } from '../users/entities';
import { UsersModule } from '../users/users.module';
import { BranchesController } from './branches.controller';
import { BranchesService } from './branches.service';
import { Branch } from './entities';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, User]), UsersModule, AuthModule],
  controllers: [BranchesController],
  providers: [BranchesService, AuthGuard, RolesGuard, JwtService, SystemConfigs],
  exports: [BranchesService, TypeOrmModule],
})
export class BranchesModule {}
