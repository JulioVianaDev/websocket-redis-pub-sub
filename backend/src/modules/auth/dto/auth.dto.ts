import { IsEmail, IsString } from 'class-validator';
import { Exact } from '@global-types/exact';
import { ILoginBodyRequest } from '@global-types/body-requests/auth.body-request';

export class LoginDto implements Exact<LoginDto, ILoginBodyRequest> {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

