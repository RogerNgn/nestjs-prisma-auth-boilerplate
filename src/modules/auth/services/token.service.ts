import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload } from '../../../shared/types/jwt.types';
import { AuthTokens } from '../../../shared/types/auth.types';
import { RedisService } from '../../redis/redis.service';
import { ConfigService } from '@nestjs/config';
import { ErrorMessages } from '../../../shared/constants/error-messages';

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
    const jwtConfig = this.configService.getOrThrow<{
      secret: string;
      refreshTokenSecret: string;
      accessTokenExpiresIn: string;
      refreshTokenExpiresIn: string;
    }>('jwt');

    this.secret = jwtConfig.secret;
    this.accessTokenExpiresIn = jwtConfig.accessTokenExpiresIn;
    this.refreshTokenExpiresIn = jwtConfig.refreshTokenExpiresIn;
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

  async verifyRefreshToken(refreshToken: string): Promise<TokenPayload> {
    try {
      const payload =
        await this.jwtService.verifyAsync<TokenPayload>(refreshToken);

      if (payload.type !== 'refresh') {
        this.logger.error('Invalid token type');
        throw new UnauthorizedException(ErrorMessages.AUTH.INVALID_TOKEN);
      }

      return payload;
    } catch (error) {
      this.logger.error('Failed to verify refresh token:', error);

      if (error instanceof UnauthorizedException) {
        throw error;
      }

      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException(ErrorMessages.AUTH.TOKEN_EXPIRED);
      }

      throw new UnauthorizedException(ErrorMessages.AUTH.INVALID_TOKEN);
    }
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
