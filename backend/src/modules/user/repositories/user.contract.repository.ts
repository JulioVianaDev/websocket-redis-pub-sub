import { GetUsersParams } from '@global-types/params/user.params';
import {
  GetUsersResponse,
  GetUserByIdResponse,
} from '@global-types/responses/user.response';
import {
  CreateUserDto,
  UpdateUserDto,
} from '../dto/user.dto';
import { File } from '@nest-lab/fastify-multer';

export abstract class IUserContractRepository {
  abstract createUser(
    data: CreateUserDto,
  ): Promise<GetUserByIdResponse>;

  abstract getAllUsers(
    params: GetUsersParams,
  ): Promise<GetUsersResponse>;

  abstract getUserById(
    id: string,
  ): Promise<GetUserByIdResponse>;

  abstract updateUser(
    id: string,
    data: UpdateUserDto,
  ): Promise<GetUserByIdResponse>;

  abstract deleteUser(
    id: string,
  ): Promise<{ success: boolean; id: string }>;

  abstract createUsersByFile(
    file: File,
  ): Promise<{ success: boolean; message: string }>;

  abstract resetPassword(
    id: string,
  ): Promise<GetUserByIdResponse>;
}
