import { Module } from '@nestjs/common';
import { SocketGateway } from './socket.gateway';
import { SocketService } from './socket.service';
import { RedisIoAdapter } from './socket.io.adapter';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [AuthModule, UserModule, ChatModule],
  providers: [SocketGateway, SocketService, RedisIoAdapter],
  exports: [SocketService],
})
export class SocketModule {}
