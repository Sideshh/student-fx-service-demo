import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { SystemConfigs } from '../common/configs';
import { User } from '../users/entities';
import { UsersService } from '../users/users.service';
import { SigninDto } from './dtos';
import { LoginAttempt } from './entities';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(LoginAttempt)
    private readonly loginAttemptRepo: Repository<LoginAttempt>,
    private readonly usersService: UsersService,
    private readonly systemConfigs: SystemConfigs,
    private readonly jwtService: JwtService,
  ) {}

  async signin({ username, password }: SigninDto): Promise<{
    accessToken: string;
    user: Omit<User, 'password'>;
  }> {
    await this.checkAttempt(username);

    const user = await this.usersRepo.findOneBy({ username });

    if (!user) {
      await this.updateLoginAttempt(username);
      throw new UnauthorizedException('Invalid username or password.');
    }

    if (!user.active) {
      throw new UnauthorizedException(
        'Your account is currently inactive. Please contact your administrator.',
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      await this.updateLoginAttempt(username);
      throw new UnauthorizedException('Invalid username or password.');
    }

    const accessToken = this.jwtService.sign({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    const { password: _, ...safeUser } = user;

    await this.removeLoginAttempt(username);

    return { accessToken, user: safeUser };
  }

  getLoggedUser() {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) {
      throw new UnauthorizedException('Authenticated user not found');
    }

    const { password, ...safeUser } = loggedUser;

    return safeUser;
  }

  private async checkAttempt(username: string) {
    const attempt = await this.loginAttemptRepo.findOneBy({ username });

    if (
      attempt &&
      attempt.retryCount === this.systemConfigs.maximumLoginAttempts
    ) {
      const updatedTime = new Date(attempt.updatedAt);
      const nowTime = new Date();
      const diffInSeconds = Math.floor(
        (nowTime.getTime() - updatedTime.getTime()) / 1000,
      );

      if (diffInSeconds < this.systemConfigs.awaitingTime) {
        throw new UnauthorizedException(
          'Your account has been temporarily locked due to multiple failed login attempts. Please try again later.',
        );
      }
    }
  }

  private async updateLoginAttempt(username: string) {
    const existingAttempt = await this.loginAttemptRepo.findOneBy({ username });

    if (!existingAttempt) {
      const tempAttempt = this.loginAttemptRepo.create({
        username,
        retryCount: 1,
      });

      return this.loginAttemptRepo.save(tempAttempt);
    }

    if (
      existingAttempt.retryCount === this.systemConfigs.maximumLoginAttempts
    ) {
      existingAttempt.retryCount = 1;

      return this.loginAttemptRepo.save(existingAttempt);
    }

    existingAttempt.retryCount += 1;

    return this.loginAttemptRepo.save(existingAttempt);
  }

  private async removeLoginAttempt(username: string) {
    const attempt = await this.loginAttemptRepo.findOneBy({ username });

    if (attempt) {
      await this.loginAttemptRepo.remove(attempt);
    }

    return attempt;
  }
}
