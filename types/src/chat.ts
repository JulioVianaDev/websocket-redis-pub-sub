export interface IChat {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}

export interface IChatMember {
    id: string;
    chatId: string;
    userId: string;
    createdAt: Date;
    deletedAt: Date | null;
}

export interface IMessage {
    id: string;
    chatId: string;
    userId: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    user?: {
        id: string;
        name: string;
        email: string;
        imageUrl: string | null;
    };
}

export interface IChatWithLatestMessage extends IChat {
    latestMessage?: IMessage | null;
    members?: IChatMember[];
}

