import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { StringValue } from 'ms';
import { SystemConfigs } from '../common/configs';
import { AuthGuard, RolesGuard } from '../common/guards';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginAttempt } from './entities';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [SystemConfigs],
      useFactory: (systemConfigs: SystemConfigs) => ({
        secret: systemConfigs.jwtSecret,
        signOptions: { expiresIn: systemConfigs.jwtExpiresIn as StringValue },
      }),
      extraProviders: [SystemConfigs],
    }),
    TypeOrmModule.forFeature([LoginAttempt]),
    UsersModule,
  ],
  providers: [
    AuthService,
    SystemConfigs,
    AuthGuard,
    RolesGuard,
  ],
  exports: [AuthGuard, RolesGuard],
  controllers: [AuthController],
})
export class AuthModule {}
