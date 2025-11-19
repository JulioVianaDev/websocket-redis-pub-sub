import { Provider } from '@nestjs/common';
import { REPOSITORY_TOKENS } from './tokens/repository-tokens';

// User
import { UserPrismaRepository } from '../../modules/user/repositories/user.prisma.repository';

/**
 * Repository providers factory
 * This creates all repository providers automatically
 */
export const createRepositoryProviders = (): Provider[] => {
  return [
    // User Repository
    UserPrismaRepository,
    {
      provide: REPOSITORY_TOKENS.USER_REPOSITORY,
      useExisting: UserPrismaRepository,
    },  
  ];
};

/**
 * Get all repository tokens for exports
 */
export const getRepositoryTokens = () => {
  return Object.values(REPOSITORY_TOKENS);
};

