import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { ChatModule } from './modules/chat/chat.module';
import { ConfigModule } from '@nestjs/config';
import { FastifyMulterModule } from '@nest-lab/fastify-multer';
import { configuration } from 'src/config/config';
import { StatusLoggerService } from './status-logger.service';
import { DatabaseModule } from 'src/infra/database';
import { RedisCacheModule } from 'src/infra/redis';
import { CommonModule } from './modules/common/common.module';
import { SocketGateway } from './modules/socket/socket.gateway';
import { SocketService } from './modules/socket/socket.service';
import { RedisIoAdapter } from './modules/socket/socket.io.adapter';
import { StorageModule } from './infra/storage/storage.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    RedisCacheModule,
    CommonModule,
    UserModule,
    AuthModule,
    ChatModule,
    RedisIoAdapter,
    FastifyMulterModule,
    StorageModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    StatusLoggerService,
    SocketGateway,
    RedisIoAdapter,
    SocketService,
  ],
})
export class AppModule {}
