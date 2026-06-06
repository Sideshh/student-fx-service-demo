import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SystemConfigs {
  constructor(private readonly configService: ConfigService) {}

  get jwtSecret(): string {
    return this.configService.getOrThrow<string>('JWT_SECRET');
  }

  get jwtExpiresIn(): string {
    return this.configService.getOrThrow<string>('JWT_EXPIRES_IN');
  }

  get bcryptSalt(): number {
    return Number(this.configService.getOrThrow<string>('BCRYPT_SALT'));
  }

  get maximumLoginAttempts(): number {
    return Number(
      this.configService.getOrThrow<string>('MAXIMUM_LOGIN_ATTEMPTS'),
    );
  }

  get awaitingTime(): number {
    return Number(this.configService.getOrThrow<string>('AWAITING_TIME'));
  }
}
