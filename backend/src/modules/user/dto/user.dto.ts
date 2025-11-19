import {
  IsString,
  IsEmail,
  IsOptional,
} from 'class-validator';
import { Exact } from '@global-types/exact';
import {
  CreateUserBodyRequest,
  UpdateUserBodyRequest,
} from '@global-types/body-requests/user.body-request';
import { GetUsersParams } from '@global-types/params/user.params';
import { RoleType } from '@global-types/user';
export class CreateUserDto
  implements Exact<CreateUserDto, CreateUserBodyRequest>
{
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsString()
  password: string;
}

export class UpdateUserDto
  implements Exact<UpdateUserDto, UpdateUserBodyRequest>
{
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

export class GetUsersDto
  implements Exact<GetUsersDto, GetUsersParams>
{
  page?: number;
  pageSize?: number;
  search?: string;
  role?: RoleType | 'ALL' = 'ALL';
}
