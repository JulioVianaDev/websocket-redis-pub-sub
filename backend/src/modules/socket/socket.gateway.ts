import { Injectable } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RedisIoAdapter } from './socket.io.adapter';
import { AuthService } from '../auth/auth.service';
import { UserService } from '../user/services/user.service';
import { ChatService } from '../chat/services/chat.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
@Injectable()
export class SocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;
  constructor(
    private redisAdapter: RedisIoAdapter,
    private authService: AuthService,
    private userService: UserService,
    private chatService: ChatService,
  ) {}

  private users: {
    user: {
      id: string;
    };
    sessionId: string;
  }[] = [];

  afterInit() {
    this.server.setMaxListeners(Infinity);
  }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.query.token as string;

      // Check if token is provided
      if (!token) {
        console.log(
          '❌ Connection refused: No token provided',
        );
        client.emit('error', {
          message: 'Authentication required',
        });
        client.disconnect(true);
        return;
      }

      // Validate token
      let payload: any;
      try {
        payload =
          await this.authService.validateToken(token);
      } catch (error) {
        console.log(
          '❌ Connection refused: Invalid token',
          error.message,
        );
        client.emit('error', { message: 'Invalid token' });
        client.disconnect(true);
        return;
      }

      // Check if user exists in database
      const userId = payload.userId;
      if (!userId) {
        console.log(
          '❌ Connection refused: No userId in token payload',
        );
        client.emit('error', {
          message: 'Invalid token payload',
        });
        client.disconnect(true);
        return;
      }

      const user =
        await this.userService.getUserById(userId);
      if (!user) {
        console.log(
          `❌ Connection refused: User ${userId} not found in database`,
        );
        client.emit('error', { message: 'User not found' });
        client.disconnect(true);
        return;
      }

      // Check if user already has an active connection
      const existingConnection = this.users.find(
        (u) => u.user.id === userId,
      );
      if (existingConnection) {
        console.log(
          `⚠️ User ${userId} already has an active connection (${existingConnection.sessionId}). Closing old connection.`,
        );
        // Find and disconnect the old socket
        const oldSocket =
          await this.server.sockets.sockets.get(
            existingConnection.sessionId,
          );
        if (oldSocket) {
          oldSocket.disconnect(true);
        }
        // Remove old connection from users array
        this.users = this.users.filter(
          (u) => u.user.id !== userId,
        );
      }

      // User is authenticated and exists in database
      console.log(
        `✅ User ${userId} connected successfully (Session: ${client.id})`,
      );
      console.log(
        `📊 Total active connections: ${this.users.length + 1}`,
      );

      client.setMaxListeners(Infinity);
      client.join('general');
      client.join(`user:${userId}`);
      this.users.push({
        sessionId: client.id,
        user: {
          id: userId,
        },
      });

      // Set up chat event handlers for this client
      this.setupChatHandlers(client, userId);
    } catch (error) {
      console.error(
        '❌ Error during socket connection:',
        error,
      );
      client.emit('error', { message: 'Connection error' });
      client.disconnect(true);
    }
  }

  private setupChatHandlers(client: Socket, userId: string) {
    // Handle chat creation
    client.on('chat:create', async (data: { name: string }) => {
      try {
        const chat = await this.chatService.createChat(
          { name: data.name },
          userId,
        );
        
        // Get chat with latest message
        const chatWithDetails = await this.chatService.getChatById(chat.id);
        
        // Emit to all clients
        this.server.to('general').emit('chat:created', chatWithDetails);
      } catch (error) {
        console.error('Error creating chat:', error);
        client.emit('error', { message: 'Failed to create chat' });
      }
    });

    // Handle message sending
    client.on('message:send', async (data: { chatId: string; content: string }) => {
      try {
        const message = await this.chatService.createMessage(
          { chatId: data.chatId, content: data.content },
          userId,
        );

        // Get updated chat with latest message
        const chat = await this.chatService.getChatById(data.chatId);

        // Emit message to all clients in the chat room
        this.server.to('general').emit('message:received', message);
        
        // Emit chat update with latest message
        this.server.to('general').emit('chat:updated', chat);
      } catch (error) {
        console.error('Error sending message:', error);
        client.emit('error', { message: 'Failed to send message' });
      }
    });
  }

  private async ensureServerInitialized() {
    if (!this.server) {
      await this.redisAdapter.connectToRedis();
      this.server = new Server();
      this.server.adapter(
        this.redisAdapter.adapterConstructor,
      );
      this.server.setMaxListeners(Infinity);
    }
  }
  handleDisconnect(client: Socket) {
    client.leave('general');
    const disconnectedUser = this.users.find(
      (user) => user.sessionId === client.id,
    );
    if (disconnectedUser) {
      client.leave(`user:${disconnectedUser.user.id}`);
    }
    this.users = this.users.filter(
      (user) => user.sessionId !== client.id,
    );

    if (disconnectedUser) {
      console.log(
        `👋 User ${disconnectedUser.user.id} disconnected (Session: ${client.id})`,
      );
    }
    console.log(
      `📊 Total active connections: ${this.users.length}`,
    );
  }

  async emitToAll(event: string, data: any) {
    if (!this.server) {
      console.warn('⚠️ Socket server not initialized');
      return;
    }
    console.log(this.users)
    this.server.to('general').emit(event, data);
  }
}
