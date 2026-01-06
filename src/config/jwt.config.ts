import { registerAs } from '@nestjs/config';

export const jwtConfig = registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET!,
  accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN!,
  refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN!,
}));
