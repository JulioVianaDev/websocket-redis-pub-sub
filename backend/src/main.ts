import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

import { RedisIoAdapter } from './modules/socket/socket.io.adapter';
import { TransformNestedKeysPipe } from './modules/common/global.pipe';
import path from 'node:path';
import fastifyMulter from 'fastify-multer';
import * as dotenv from 'dotenv';
import { ConfigService } from '@nestjs/config';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function bootstrap() {
  const app =
    await NestFactory.create<NestFastifyApplication>(
      AppModule,
      new FastifyAdapter(),
    );
  const configService = app.get(ConfigService);

  app.useGlobalPipes(
    new TransformNestedKeysPipe(),
    new ValidationPipe({
      transform: true,
    }),
  );
  const redisIoAdapter = new RedisIoAdapter(app);

  await redisIoAdapter.connectToRedis();

  app.useWebSocketAdapter(redisIoAdapter);
    const config = new DocumentBuilder()
      .setTitle('Documentação da api do sistema da ws')
    .setDescription(
      'Aqui contém toda a documentação da flatirons, e exemplos de como enviar os dados para a api',
    )
    .addServer('/v1')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(
    app,
    config,
  );
  SwaggerModule.setup('/api', app, document);

  app.useStaticAssets({
    root: `${configService.get('rootPath')}/${configService.get('upload.folderBase')}`,
    prefix: '/v1/uploads/',
  });

  app.enableVersioning();
  app.enableCors({
    origin: '*',
  });

  await app.register(fastifyMulter.contentParser);

  // await app.listen(process.env.NEST_PORT, '0.0.0.0');
  await app.listen(process.env.NEST_PORT);
}
bootstrap();