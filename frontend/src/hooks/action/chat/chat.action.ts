import { API_ROUTES } from "@/api";
import api from "@/axios/axios.v1";
import { ICreateChatBodyRequest } from "@global-types/body-requests/chat.body-request";
import {
    ICreateChatResponse,
    IGetChatsResponse,
    IGetChatByIdResponse,
    IGetMessagesResponse,
} from "@global-types/responses/chat.response";

export const getChatsAction = async (): Promise<IGetChatsResponse> => {
    const response = await api.get<IGetChatsResponse>(API_ROUTES.CHATS.GET);
    return response;
};

export const getChatByIdAction = async (
    id: string,
): Promise<IGetChatByIdResponse> => {
    const response = await api.get<IGetChatByIdResponse>(
        API_ROUTES.CHATS.GET_BY_ID(id),
    );
    return response;
};

export const getMessagesAction = async (
    chatId: string,
): Promise<IGetMessagesResponse> => {
    const response = await api.get<IGetMessagesResponse>(
        API_ROUTES.CHATS.GET_MESSAGES(chatId),
    );
    return response;
};

