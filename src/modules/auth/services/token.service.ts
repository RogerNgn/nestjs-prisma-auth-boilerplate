import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jwtConstants } from '../../../config/jwt.config';
import { TokenPayload } from '../../../shared/types/jwt.types';
import { AuthTokens } from '../../../shared/types/auth.types';

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  constructor(private readonly jwtService: JwtService) {}

  generateAccessToken(
    userId: string,
    email: string,
    firstName: string,
    lastName: string,
  ): string {
    this.logger.log(`Generating access token for user ${userId}`);
    const payload: TokenPayload = {
      sub: userId,
      email,
      firstName,
      lastName,
      type: 'access',
    };
    return this.jwtService.sign(payload, {
      secret: jwtConstants.accessTokenSecret,
      expiresIn: jwtConstants.accessTokenExpiresIn,
    } as any);
  }

  generateRefreshToken(
    userId: string,
    email: string,
    firstName: string,
    lastName: string,
  ): string {
    this.logger.log(`Generating refresh token for user ${userId}`);
    const payload: TokenPayload = {
      sub: userId,
      email,
      firstName,
      lastName,
      type: 'refresh',
    };
    return this.jwtService.sign(payload, {
      secret: jwtConstants.refreshTokenSecret,
      expiresIn: jwtConstants.refreshTokenExpiresIn,
    } as any);
  }

  generateTokensPair(
    userId: string,
    email: string,
    firstName: string,
    lastName: string,
  ): AuthTokens {
    this.logger.log(`Generating token pair for user ${userId}`);
    const accessToken = this.generateAccessToken(
      userId,
      email,
      firstName,
      lastName,
    );
    const refreshToken = this.generateRefreshToken(
      userId,
      email,
      firstName,
      lastName,
    );

    return {
      accessToken,
      refreshToken,
    };
  }
}
