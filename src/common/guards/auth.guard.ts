import {
  CanActivate,
  ExecutionContext,
  HttpException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/entities';
import { ROLE } from '../enums';
import { SystemConfigs } from '../configs';
import { UsersService } from '../../users/users.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly systemConfigs: SystemConfigs,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) throw new HttpException('Missing token', 498);

    try {
      const payload: {
        sub: string;
        username: string;
        role: ROLE;
        iat: number;
        exp: number;
      } = await this.jwtService.verifyAsync(token, {
        secret: this.systemConfigs.jwtSecret,
      });

      request['userRole'] = payload.role;

      const user = await this.usersRepo.findOneBy({ username: payload.username });

      if (!user) throw new NotFoundException('User not found');

      this.usersService.setLoggedUser(user);

      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Invalid or expired token';

      throw new HttpException(message, 498);
    }
  }

  private extractToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    return type === 'Bearer' ? token : undefined;
  }
}
