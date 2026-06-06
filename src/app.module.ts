import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { BranchesModule } from './branches/branches.module';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SeedsModule } from './seeds/seeds.module';
import { StudentsModule } from './students/students.module';
import { TransferRequestsModule } from './transfer-requests/transfer-requests.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: parseInt(configService.get<string>('DB_PORT', '5433'), 10),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'root'),
        database: configService.get<string>('DB_NAME', 'dfcc-poc'),
        synchronize: configService.get<string>('DB_SYNC', 'false') === 'true',
        autoLoadEntities: true,
      }),
    }),
    BranchesModule,
    UsersModule,
    AuthModule,
    StudentsModule,
    AuditLogsModule,
    TransferRequestsModule,
    SeedsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
