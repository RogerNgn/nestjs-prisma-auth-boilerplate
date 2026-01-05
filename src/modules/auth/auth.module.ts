import { Module } from '@nestjs/common';
import { JwtModule, JwtSignOptions } from '@nestjs/jwt';
import { AuthService } from './services/auth.service';
import { TokenService } from './services/token.service';
import { AuthController } from './auth.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { jwtConstants } from '../../config/jwt.config';

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({
      secret: jwtConstants.accessTokenSecret,
      signOptions: {
        expiresIn:
          jwtConstants.accessTokenExpiresIn as JwtSignOptions['expiresIn'],
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, TokenService],
  exports: [AuthService, TokenService],
})
export class AuthModule {}
