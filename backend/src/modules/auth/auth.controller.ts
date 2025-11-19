import { Controller, Post, Body, UploadedFile, UseInterceptors } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { UserService } from "../user/services/user.service";
import { CreateUserDto } from "../user/dto/user.dto";
import { LoginDto } from "./dto/auth.dto";
import { FileInterceptor } from "@nest-lab/fastify-multer";
import { File } from "@nest-lab/fastify-multer";

@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @Post('login')
  async loginUser(@Body() loginDto: LoginDto) {
    return this.authService.loginUser(loginDto);
  }

  @Post('register')
  @UseInterceptors(FileInterceptor('file'))
  async createUser(
    @UploadedFile() file: File | undefined,
    @Body() data: CreateUserDto,
  ) {
    return this.authService.registerUser({
      data,
      file,
    });
  }
}
