import { Inject, Injectable } from '@nestjs/common';
import { REPOSITORY_TOKENS } from 'src/infra/database/tokens/repository-tokens';
import { IChatContractRepository } from '../repositories/chat.contract.repository';
import {
  ICreateChatResponse,
  IGetChatsResponse,
  IGetChatByIdResponse,
  ICreateMessageResponse,
  IGetMessagesResponse,
} from '@global-types/responses/chat.response';
import { ICreateChatBodyRequest, ICreateMessageBodyRequest } from '@global-types/body-requests/chat.body-request';

@Injectable()
export class ChatService {
  constructor(
    @Inject(REPOSITORY_TOKENS.CHAT_REPOSITORY)
    private readonly chatRepository: IChatContractRepository,
  ) {}

  async createChat(
    data: ICreateChatBodyRequest,
    userId: string,
  ): Promise<ICreateChatResponse> {
    return this.chatRepository.createChat(data, userId);
  }

  async getAllChats(): Promise<IGetChatsResponse> {
    return this.chatRepository.getAllChats();
  }

  async getChatById(id: string): Promise<IGetChatByIdResponse> {
    return this.chatRepository.getChatById(id);
  }

  async createMessage(
    data: ICreateMessageBodyRequest,
    userId: string,
  ): Promise<ICreateMessageResponse> {
    return this.chatRepository.createMessage(data, userId);
  }

  async getMessagesByChatId(chatId: string): Promise<IGetMessagesResponse> {
    return this.chatRepository.getMessagesByChatId(chatId);
  }
}

