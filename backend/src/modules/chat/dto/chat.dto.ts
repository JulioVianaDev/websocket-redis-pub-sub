import { IsString } from 'class-validator';
import { Exact } from '@global-types/exact';
import {
  ICreateChatBodyRequest,
  ICreateMessageBodyRequest,
} from '@global-types/body-requests/chat.body-request';

export class CreateChatDto
  implements Exact<CreateChatDto, ICreateChatBodyRequest>
{
  @IsString()
  name: string;
}

export class CreateMessageDto
  implements Exact<CreateMessageDto, ICreateMessageBodyRequest>
{
  @IsString()
  chatId: string;

  @IsString()
  content: string;
}

