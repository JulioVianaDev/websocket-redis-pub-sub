import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ChatService } from '../services/chat.service';
import { AuthGuard } from '@nestjs/passport';
import { CreateChatDto, CreateMessageDto } from '../dto/chat.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { JWTUser } from 'src/modules/auth/guard/user.decorator';
import { JWTUserType } from '@global-types/jwt-user';

@Controller({ path: 'chats', version: '1' })
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard('jwt'))
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post()
  async createChat(
    @Body() createChatDto: CreateChatDto,
    @JWTUser() user: JWTUserType,
  ) {
    return this.chatService.createChat(createChatDto, user.id);
  }

  @Get()
  async getAllChats() {
    return this.chatService.getAllChats();
  }

  @Get(':id')
  async getChatById(@Param('id') id: string) {
    return this.chatService.getChatById(id);
  }

  @Get(':id/messages')
  async getMessagesByChatId(@Param('id') chatId: string) {
    return this.chatService.getMessagesByChatId(chatId);
  }

  @Post(':id/messages')
  async createMessage(
    @Param('id') chatId: string,
    @Body() createMessageDto: Omit<CreateMessageDto, 'chatId'>,
    @JWTUser() user: JWTUserType,
  ) {
    return this.chatService.createMessage(
      { ...createMessageDto, chatId },
      user.id,
    );
  }
}

