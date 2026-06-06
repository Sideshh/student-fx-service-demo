import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SigninDto } from './dtos';
import { AuthGuard } from '../common/guards';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signin')
  signin(@Body() dto: SigninDto) {
    return this.authService.signin(dto);
  }

  @Get('logged-user')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('accessToken')
  getLoggedUser() {
    return this.authService.getLoggedUser();
  }
}
