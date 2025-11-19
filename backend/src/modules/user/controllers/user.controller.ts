import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
  UseGuards,
  Patch,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Query,
} from '@nestjs/common';
import { UserService } from '../services/user.service';
import { AuthGuard } from '@nestjs/passport';
import {
  CreateUserDto,
  GetUsersDto,
  UpdateUserDto,
} from '../dto/user.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
} from '@nestjs/swagger';
import {
  FileInterceptor,
  File,
  FilesInterceptor,
} from '@nest-lab/fastify-multer';
import { JWTUser } from 'src/modules/auth/guard/user.decorator';
import { JWTUserType } from '@global-types/jwt-user';
import { GetUsersParams } from '@global-types/params/user.params';
@Controller({ path: 'users', version: '1' })
@ApiBearerAuth('access-token')
export class UserController {
  constructor(private userService: UserService) {}

  @Post('/create')
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.userService.createUser(createUserDto);
  }

  @Get()
  async getAllUsers(@Query() params: GetUsersDto) {
    return this.userService.getAllUsers(params);
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }

  @Put('/edit/:id')
  async updateUser(
    @Param('id') id: string,
    @Body()
    body: UpdateUserDto,
  ) {
    return this.userService.updateUser(id, body);
  }

  @Delete('/delete/:id')
  async deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(id);
  }

  @Patch('/reset-password/:id')
  async resetPassword(@Param('id') id: string) {
    return this.userService.resetPassword(id);
  }

  @Post('/import-by-file')
  @ApiOperation({ summary: 'Uploads a single file' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({
    required: true,
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async singleFile(
    @UploadedFile() file: File,
    @JWTUser() user: JWTUserType,
  ) {
    console.log('chegou');
    return await this.userService.createUsersByFile(file);
  }

  @Patch('/files')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Uploads multiple files' })
  @UseInterceptors(FilesInterceptor('files', 4))
  @ApiBody({
    required: true,
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  multipleFiles(@UploadedFiles() files: Array<File>) {
    return console.log(files);
  }
}
