import { Global, Module } from '@nestjs/common';
import { databaseProvider, repositoryProviders } from './database.providers';
import { DATABASE_TOKEN } from './tokens/database-token';
import { REPOSITORY_TOKENS } from './tokens/repository-tokens';
import { PrismaService } from 'src/prisma/prisma.service';

/**
 * Global Database Module
 * 
 * Provides Prisma-based repositories for the entire application.
 * 
 * Usage in services:
 * @example
 * ```typescript
 * import { REPOSITORY_TOKENS } from '@infra/database/tokens/repository-tokens';
 * 
 * @Injectable()
 * export class UserService {
 *   constructor(
 *     @Inject(REPOSITORY_TOKENS.USER_REPOSITORY)
 *     private readonly userRepository: IUserContractRepository,
 *   ) {}
 * }
 * ```
 */
@Global()
@Module({
  providers: [databaseProvider, ...repositoryProviders,PrismaService],
  exports: [DATABASE_TOKEN, ...Object.values(REPOSITORY_TOKENS), PrismaService],
})
export class DatabaseModule {}
