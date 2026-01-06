import { Module, Global, Logger } from '@nestjs/common';
import { RedisService } from './redis.service';
import { ConfigService } from '@nestjs/config';
import { redisConfig } from 'src/config/redis.config';
import Redis from 'ioredis';

@Global()
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: (configService: ConfigService) => {
        const logger = new Logger(RedisModule.name);
        const redis =
          configService.getOrThrow<ReturnType<typeof redisConfig>>('redis');

        const redisClient = new Redis({
          host: redis.host,
          port: redis.port,
          password: redis.password,
          db: redis.db,
        });

        redisClient.on('error', (err) => {
          logger.error('Redis Client Error:', err);
        });

        redisClient.on('connect', () => {
          logger.log('Redis Client Connected');
        });

        redisClient.on('reconnecting', () => {
          logger.log('Redis Client Reconnecting');
        });

        redisClient.on('ready', () => {
          logger.log('Redis Client Ready');
        });

        return redisClient;
      },
      inject: [ConfigService],
    },

    RedisService,
  ],
  exports: ['REDIS_CLIENT', RedisService],
})
export class RedisModule {}
