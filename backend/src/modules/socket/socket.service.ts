import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';
import { SocketGateway } from './socket.gateway';

@Injectable()
export class SocketService {
  constructor(private readonly socketGateway: SocketGateway) {}
  emitToAll(event: string, data: { payload: string; completed: boolean }) {
    this.socketGateway.emitToAll(event, data);
  }
}
