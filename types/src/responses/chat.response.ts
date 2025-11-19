import { IChat, IChatWithLatestMessage, IMessage } from "../chat";

export interface ICreateChatResponse extends IChat {}

export interface IGetChatsResponse {
    data: IChatWithLatestMessage[];
}

export interface IGetChatByIdResponse extends IChatWithLatestMessage {}

export interface ICreateMessageResponse extends IMessage {}

export interface IGetMessagesResponse {
    data: IMessage[];
}

