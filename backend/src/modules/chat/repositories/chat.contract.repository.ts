import {
  ICreateChatResponse,
  IGetChatsResponse,
  IGetChatByIdResponse,
  ICreateMessageResponse,
  IGetMessagesResponse,
} from '@global-types/responses/chat.response';
import { ICreateChatBodyRequest, ICreateMessageBodyRequest } from '@global-types/body-requests/chat.body-request';

export abstract class IChatContractRepository {
  abstract createChat(
    data: ICreateChatBodyRequest,
    userId: string,
  ): Promise<ICreateChatResponse>;

  abstract getAllChats(): Promise<IGetChatsResponse>;

  abstract getChatById(id: string): Promise<IGetChatByIdResponse>;

  abstract createMessage(
    data: ICreateMessageBodyRequest,
    userId: string,
  ): Promise<ICreateMessageResponse>;

  abstract getMessagesByChatId(chatId: string): Promise<IGetMessagesResponse>;
}

