import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload } from '../../../shared/types/jwt.types';
import { AuthTokens } from '../../../shared/types/auth.types';
import { RedisService } from '../../redis/redis.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  private readonly REFRESH_TOKEN_PREFIX = 'refresh_token:';
  private readonly secret: string;
  private readonly accessTokenExpiresIn: string;
  private readonly refreshTokenExpiresIn: string;

  constructor(
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {
    this.secret = this.configService.getOrThrow<string>('jwt.secret');
    this.accessTokenExpiresIn = this.configService.getOrThrow<string>(
      'jwt.accessTokenExpiresIn',
    );
    this.refreshTokenExpiresIn = this.configService.getOrThrow<string>(
      'jwt.refreshTokenExpiresIn',
    );
  }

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
      secret: this.secret,
      expiresIn: this.accessTokenExpiresIn,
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
      secret: this.secret,
      expiresIn: this.refreshTokenExpiresIn,
    } as any);
  }

  async generateTokensPair(
    userId: string,
    email: string,
    firstName: string,
    lastName: string,
  ): Promise<AuthTokens> {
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

    await this.saveRefreshToken(userId, refreshToken);

    return {
      accessToken,
      refreshToken,
    };
  }

  private async saveRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    const key = `${this.REFRESH_TOKEN_PREFIX}${userId}`;
    const expiresIn = this.parseExpiresIn(this.refreshTokenExpiresIn);
    await this.redisService.set(key, refreshToken, expiresIn);
    this.logger.log(`Refresh token saved to Redis for user ${userId}`);
  }

  async validateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<boolean> {
    const key = `${this.REFRESH_TOKEN_PREFIX}${userId}`;
    const storedToken = await this.redisService.get(key);
    return storedToken === refreshToken;
  }

  async revokeRefreshToken(userId: string): Promise<void> {
    const key = `${this.REFRESH_TOKEN_PREFIX}${userId}`;
    await this.redisService.del(key);
    this.logger.log(`Refresh token revoked for user ${userId}`);
  }

  private parseExpiresIn(expiresIn: string): number {
    const unit = expiresIn.slice(-1);
    const value = parseInt(expiresIn.slice(0, -1), 10);

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 60 * 60;
      case 'd':
        return value * 24 * 60 * 60;
      default:
        return 7 * 24 * 60 * 60;
    }
  }
}
