import { Module } from '@nestjs/common';
import { SocketGateway } from './socket.gateway';
import { SocketService } from './socket.service';
import { RedisIoAdapter } from './socket.io.adapter';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [AuthModule, UserModule],
  providers: [SocketGateway, SocketService, RedisIoAdapter],
  exports: [SocketService],
})
export class SocketModule {}
