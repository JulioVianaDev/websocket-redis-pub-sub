/**
 * Repository Injection Tokens
 * Use these symbols for type-safe dependency injection
 */
export const REPOSITORY_TOKENS = {
  // User
  USER_REPOSITORY: Symbol('USER_REPOSITORY'),

  // File
  FILE_REPOSITORY: Symbol('FILE_REPOSITORY'),
} as const;

export type RepositoryTokens =
  (typeof REPOSITORY_TOKENS)[keyof typeof REPOSITORY_TOKENS];
