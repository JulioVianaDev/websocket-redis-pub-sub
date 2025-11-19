import { IMessage, IChatWithLatestMessage } from "./chat";

export interface ISocketEvents {
    // Client to Server
    "chat:create": (data: { name: string }) => void;
    "message:send": (data: { chatId: string; content: string }) => void;
    
    // Server to Client
    "chat:created": (data: IChatWithLatestMessage) => void;
    "message:received": (data: IMessage) => void;
    "chat:updated": (data: IChatWithLatestMessage) => void;
}

