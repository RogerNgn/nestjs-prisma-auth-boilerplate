import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ResponseInterceptor } from './core/interceptors/response.interceptor';
import { HttpExceptionsFilter } from './core/filters/http-exception.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(join(process.cwd(), 'public'), {
    prefix: '/',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const config = new DocumentBuilder()
    .setTitle('Streaming VIP Pro API')
    .setDescription('API for the Streaming VIP Pro project')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
      },
      'access-token',
    )
    .addTag('_DEV', 'Development endpoints')
    .setVersion('1.0')
    .build();

  const documentFactory = () => {
    const document = SwaggerModule.createDocument(app, config);
    if (document.tags) {
      document.tags.sort((a, b) => {
        if (a.name === '_DEV') return -1;
        if (b.name === '_DEV') return 1;
        return a.name.localeCompare(b.name);
      });
    }
    return document;
  };

  SwaggerModule.setup('swagger', app, documentFactory, {
    swaggerOptions: {
      supportedSubmitMethods: ['get', 'post', 'put', 'delete', 'patch'],
      tagsSorter: (a, b) => {
        if (a === '_DEV') return -1;
        if (b === '_DEV') return 1;
        return a.localeCompare(b);
      },
    },
    customJs: '/swagger-custom.js',
  });

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionsFilter());

  const port = process.env.APP_PORT ?? 3000;
  await app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}
bootstrap();
