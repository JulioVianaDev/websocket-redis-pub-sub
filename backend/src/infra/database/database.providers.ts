import { Provider } from '@nestjs/common';
import { DATABASE_TOKEN } from './tokens/database-token';
import { REPOSITORY_TOKENS } from './tokens/repository-tokens';
import { PrismaService } from '../../prisma/prisma.service';

// Repository imports
import { UserPrismaRepository } from '../../modules/user/repositories/user.prisma.repository';
import { FilePrismaRepository } from 'src/modules/file/repositories/file.prisma.repository';
import { ChatPrismaRepository } from '../../modules/chat/repositories/chat.prisma.repository';

/**
 * Database provider for PrismaService
 */
export const databaseProvider: Provider = {
  provide: DATABASE_TOKEN,
  useClass: PrismaService,
};

/**
 * All Prisma repository providers
 */
export const repositoryProviders: Provider[] = [
  // User
  UserPrismaRepository,
  {
    provide: REPOSITORY_TOKENS.USER_REPOSITORY,
    useExisting: UserPrismaRepository,
  },

  // File
  FilePrismaRepository,
  {
    provide: REPOSITORY_TOKENS.FILE_REPOSITORY,
    useExisting: FilePrismaRepository,
  },

  // Chat
  ChatPrismaRepository,
  {
    provide: REPOSITORY_TOKENS.CHAT_REPOSITORY,
    useExisting: ChatPrismaRepository,
  },
];
