import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { IUserContractRepository } from './user.contract.repository';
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
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import Papa from 'papaparse';
import { validateData } from '@global-types/helpers/validateCsvFile';
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';

@Injectable()
export class UserPrismaRepository
  implements IUserContractRepository
{
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async createUser(
    data: CreateUserDto,
  ): Promise<GetUserByIdResponse> {
    const saltRounds = parseInt(
      this.configService.get('BCRYPT_SALT_ROUNDS'),
      10,
    );
    const hashedPassword = await bcrypt.hash(
      data.password ,
      saltRounds,
    );

    return this.prisma.user.create({
      data: {
        ...data,
        createdAt: new Date(),
        password: hashedPassword,
      },
    });
  }

  async getAllUsers(
    params: GetUsersParams,
  ): Promise<GetUsersResponse> {
    let {
      page = 1,
      pageSize = 10,
      search = '',
      role,
    } = params;

    page = Math.max(1, page);

    const skip = (page - 1) * pageSize;
    const take = pageSize;

    const conditions: Prisma.UserWhereInput[] = [];

    if (search) {
      conditions.push({
        OR: [
          {
            name: { contains: search, mode: 'insensitive' },
          },
          {
            email: {
              contains: search,
              mode: 'insensitive',
            },
          },
        ],
      });
    }


    const where: Prisma.UserWhereInput =
      conditions.length > 0 ? { AND: conditions } : {};
    const users = await this.prisma.user.findMany({
      where,
      skip,
      omit: { password: true },
      take,
      orderBy: {
        id: 'desc',
      },
    });

    const total = await this.prisma.user.count({ where });
    return {
      data: users,
      metadata: {
        page,
        hasNextPage: total > page * pageSize,
        hasPreviousPage: page > 1,
        search,
        total,
      },
    };
  }

  async getUserById(
    id: string,
  ): Promise<GetUserByIdResponse> {
    return this.prisma.user.findUnique({
      where: { id },
      omit: { password: true },
    });
  }

  async updateUser(
    id: string,
    data: UpdateUserDto,
  ): Promise<GetUserByIdResponse> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async deleteUser(
    id: string,
  ): Promise<{ success: boolean; id: string }> {
    await this.prisma.user.delete({
      where: { id },
    });
    return { success: true, id };
  }

  async createUsersByFile(
    file: File,
  ): Promise<{ success: boolean; message: string }> {
    if (!file) {
      return {
        message:
          'Não é possível criar usuários sem arquivo',
        success: false,
      };
    }

    const permittedFields = [
      'name',
      'email',
      'cpf',
      'age',
      'gender',
      'role',
      'coins',
    ];
    const createUsersData: CreateUserDto[] = [];

    return new Promise((resolve, reject) => {
      Papa.parse(file.buffer.toString(), {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          try {
            const { data } = results;
            const { errors, sanitizedData } =
              validateData(data);
            if (errors.length > 0) {
              console.log(errors);
              return reject(ApiBadRequestResponse());
            }
            for (const user of sanitizedData) {
              const userData: Partial<CreateUserDto> = {};
              for (const field of permittedFields) {
                if (user[field]) {
                  if (
                    field === 'age' ||
                    field === 'coins'
                  ) {
                    userData[field] = Number(user[field]);
                  } else {
                    userData[field] = user[field];
                  }
                }
              }

              const saltRounds = parseInt(
                this.configService.get(
                  'BCRYPT_SALT_ROUNDS',
                ),
                10,
              );
              const hashedPassword = await bcrypt.hash(
                user.cpf,
                saltRounds,
              );

              userData.password = hashedPassword;
              createUsersData.push(
                userData as CreateUserDto,
              );
            }

            await this.prisma.user.createMany({
              data: createUsersData.map((user) => ({
                ...user,
                createdAt: new Date(),
              })),
              skipDuplicates: true,
            });

            resolve({
              success: true,
              message: 'Users created successfully.',
            });
          } catch (err) {
            console.log(err);
            reject(ApiBadGatewayResponse());
          }
        },
        error: (err) => {
          console.log(err);
          reject(ApiBadGatewayResponse());
        },
      });
    });
  }

  async resetPassword(
    id: string,
  ): Promise<GetUserByIdResponse> {
    const saltRounds = parseInt(
      this.configService.get('BCRYPT_SALT_ROUNDS'),
      10,
    );
    const hashedPassword = await bcrypt.hash(
      'myndseducation',
      saltRounds,
    );

    return this.prisma.user.update({
      where: { id },
      data: {
        password: hashedPassword,
      },
      omit: { password: true },
    });
  }
}
