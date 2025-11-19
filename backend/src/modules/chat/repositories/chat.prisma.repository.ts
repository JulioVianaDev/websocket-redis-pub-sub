import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IChatContractRepository } from './chat.contract.repository';
import {
  ICreateChatResponse,
  IGetChatsResponse,
  IGetChatByIdResponse,
  ICreateMessageResponse,
  IGetMessagesResponse,
} from '@global-types/responses/chat.response';
import { ICreateChatBodyRequest, ICreateMessageBodyRequest } from '@global-types/body-requests/chat.body-request';

@Injectable()
export class ChatPrismaRepository implements IChatContractRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createChat(
    data: ICreateChatBodyRequest,
    userId: string,
  ): Promise<ICreateChatResponse> {
    const chat = await this.prisma.chat.create({
      data: {
        name: data.name,
        members: {
          create: {
            userId: userId,
          },
        },
      },
    });

    return chat;
  }

  async getAllChats(): Promise<IGetChatsResponse> {
    const chats = await this.prisma.chat.findMany({
      where: {
        deletedAt: null,
      },
      include: {
        messages: {
          where: {
            deletedAt: null,
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                imageUrl: true,
              },
            },
          },
        },
        members: {
          where: {
            deletedAt: null,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    const chatsWithLatestMessage = chats.map((chat) => ({
      id: chat.id,
      name: chat.name,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      deletedAt: chat.deletedAt,
      latestMessage: chat.messages[0]
        ? {
            id: chat.messages[0].id,
            chatId: chat.messages[0].chatId,
            userId: chat.messages[0].userId,
            content: chat.messages[0].content,
            createdAt: chat.messages[0].createdAt,
            updatedAt: chat.messages[0].updatedAt,
            deletedAt: chat.messages[0].deletedAt,
            user: chat.messages[0].user,
          }
        : null,
      members: chat.members.map((member) => ({
        id: member.id,
        chatId: member.chatId,
        userId: member.userId,
        createdAt: member.createdAt,
        deletedAt: member.deletedAt,
      })),
    }));

    return {
      data: chatsWithLatestMessage,
    };
  }

  async getChatById(id: string): Promise<IGetChatByIdResponse> {
    const chat = await this.prisma.chat.findUnique({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        messages: {
          where: {
            deletedAt: null,
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                imageUrl: true,
              },
            },
          },
        },
        members: {
          where: {
            deletedAt: null,
          },
        },
      },
    });

    if (!chat) {
      throw new Error('Chat not found');
    }

    return {
      id: chat.id,
      name: chat.name,
      createdAt: chat.createdAt,
      updatedAt: chat.updatedAt,
      deletedAt: chat.deletedAt,
      latestMessage: chat.messages[0]
        ? {
            id: chat.messages[0].id,
            chatId: chat.messages[0].chatId,
            userId: chat.messages[0].userId,
            content: chat.messages[0].content,
            createdAt: chat.messages[0].createdAt,
            updatedAt: chat.messages[0].updatedAt,
            deletedAt: chat.messages[0].deletedAt,
            user: chat.messages[0].user,
          }
        : null,
      members: chat.members.map((member) => ({
        id: member.id,
        chatId: member.chatId,
        userId: member.userId,
        createdAt: member.createdAt,
        deletedAt: member.deletedAt,
      })),
    };
  }

  async createMessage(
    data: ICreateMessageBodyRequest,
    userId: string,
  ): Promise<ICreateMessageResponse> {
    // Check if user is a member of the chat, if not, add them
    const existingMember = await this.prisma.chatMember.findUnique({
      where: {
        chatId_userId: {
          chatId: data.chatId,
          userId: userId,
        },
        deletedAt: null,
      },
    });

    if (!existingMember) {
      // Add user as member
      await this.prisma.chatMember.create({
        data: {
          chatId: data.chatId,
          userId: userId,
        },
      });
    }

    const message = await this.prisma.message.create({
      data: {
        chatId: data.chatId,
        userId: userId,
        content: data.content,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            imageUrl: true,
          },
        },
      },
    });

    // Update chat's updatedAt
    await this.prisma.chat.update({
      where: { id: data.chatId },
      data: { updatedAt: new Date() },
    });

    return {
      id: message.id,
      chatId: message.chatId,
      userId: message.userId,
      content: message.content,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
      deletedAt: message.deletedAt,
      user: message.user,
    };
  }

  async getMessagesByChatId(chatId: string): Promise<IGetMessagesResponse> {
    const messages = await this.prisma.message.findMany({
      where: {
        chatId,
        deletedAt: null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            imageUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return {
      data: messages.map((message) => ({
        id: message.id,
        chatId: message.chatId,
        userId: message.userId,
        content: message.content,
        createdAt: message.createdAt,
        updatedAt: message.updatedAt,
        deletedAt: message.deletedAt,
        user: message.user,
      })),
    };
  }
}

