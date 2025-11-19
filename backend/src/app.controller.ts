import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { SocketService } from './modules/socket/socket.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly socketService: SocketService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('ping')
  ping(): { status: string } {
    return { status: 'ok' };
  }

  @Get('socket')
  async socket() {
    console.log('socket enviado');
    return this.socketService.emitToAll('test', {
      payload: 'Hello, world!',
      completed: true,
    });
  }
}
