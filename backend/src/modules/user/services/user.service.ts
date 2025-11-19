import { Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { REPOSITORY_TOKENS } from 'src/infra/database/tokens/repository-tokens';
import { GetUsersParams } from '@global-types/params/user.params';
import {
  CreateUserDto,
  GetUsersDto,
  UpdateUserDto,
} from '../dto/user.dto';
import {
  GetUsersResponse,
  GetUserByIdResponse,
} from '@global-types/responses/user.response';
import { Prisma } from '@prisma/client';
import { File } from '@nest-lab/fastify-multer';
import Papa from 'papaparse';
import { validateData } from '@global-types/helpers/validateCsvFile';
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { IUserContractRepository } from '../repositories/user.contract.repository';

@Injectable()
export class UserService {
  constructor(
    @Inject(REPOSITORY_TOKENS.USER_REPOSITORY)
    private readonly userRepository: IUserContractRepository,
    private readonly configService: ConfigService,
  ) {}

  async createUser(data: CreateUserDto) {
    return this.userRepository.createUser(data);
  }

  async getAllUsers(
    params: GetUsersDto,
  ): Promise<GetUsersResponse> {
    return this.userRepository.getAllUsers(params);
  }

  async getUserById(
    id: string,
  ): Promise<GetUserByIdResponse> {
    return this.userRepository.getUserById(id);
  }

  async updateUser(id: string, data: UpdateUserDto) {
    return this.userRepository.updateUser(id, data);
  }

  async deleteUser(id: string) {
    return this.userRepository.deleteUser(id);
  }

  async createUsersByFile(file: File) {
    return this.userRepository.createUsersByFile(file);
  }

  async resetPassword(id: string) {
    return this.userRepository.resetPassword(id);
  }
}
