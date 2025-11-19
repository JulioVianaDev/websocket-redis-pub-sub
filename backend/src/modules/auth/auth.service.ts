import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { IAuthLoginResponse } from '@global-types/responses/auth.response';
import { CreateUserDto } from '../user/dto/user.dto';
import { FileService } from '../file/services/file.service';
import { UserService } from '../user/services/user.service';
import { File } from '@nest-lab/fastify-multer';
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly fileService: FileService,  
    private readonly userService: UserService,
  ) {}

  async loginUser(data: {
    email: string;
    password: string;
  }): Promise<IAuthLoginResponse> {
    const { email, password } = data;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('User not found!');
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'Incorrect password!',
      );
    }
    const token = this.jwtService.sign(
      { userId: user.id },
      { secret: process.env.JWT_SECRET, expiresIn: '10h' },
    );
    return { token, id: user.id, user: user };
  }

  async registerUser({
    data,
    file,
  }: {
    data: CreateUserDto;
    file: File;
  }) : Promise<IAuthLoginResponse> {
     const user = await this.userService.createUser(data);
    if (file) {
      const fileResponse = await this.fileService.saveFile({
        file,
        module: 'user',
        userId: Number(user.id),
      });
      await this.userService.updateUser(user.id, {
        imageUrl: fileResponse.url,
      });
      user.imageUrl = fileResponse.url;
    }

    const token = this.jwtService.sign(
      { userId: user.id },
      { secret: process.env.JWT_SECRET, expiresIn: '10h' },
    );
    return { token, id: user.id, user: { ...user, password: undefined } };
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
