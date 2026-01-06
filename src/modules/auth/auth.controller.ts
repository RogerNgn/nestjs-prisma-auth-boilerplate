import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { AuthTokens } from '../../shared/types/auth.types';
import { CurrentUser } from 'src/shared/decorators/auth/current-user.decorator';
import { Auth } from 'src/shared/decorators/auth/auth.decorator';
import type { TokenPayload } from 'src/shared/types/jwt.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<AuthTokens> {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<AuthTokens> {
    return this.authService.login(loginDto);
  }

  @Post('logout')
  @Auth()
  async logout(@CurrentUser() user: TokenPayload): Promise<void> {
    return this.authService.logout(user.sub);
  }

  @Post('refresh')
  async refresh(@Body() refreshTokenDto: RefreshTokenDto): Promise<AuthTokens> {
    return this.authService.refresh(refreshTokenDto);
  }
}
