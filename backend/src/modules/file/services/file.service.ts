import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import { randomUUID } from 'crypto';
import * as mime from 'mime-types';
import { FileRepositoryContract } from '../repositories/file.repository.contract';
import { IFileEntity, Module } from '@global-types/file';
import { File } from '@nest-lab/fastify-multer';
import { StorageServiceProvider } from './storage.service';
import { IPostSaveFileResponse } from '@global-types/responses/file.response';
import { REPOSITORY_TOKENS } from 'src/infra';

@Injectable()
export class FileService {
  constructor(
    private configService: ConfigService,
    @Inject(REPOSITORY_TOKENS.FILE_REPOSITORY)
    private fileRepository: FileRepositoryContract,
    private storageService: StorageServiceProvider,
  ) {}

  private getFileType(
    extension: string,
  ): 'image' | 'document' | 'video' | 'audio' {
    const mimeType = mime.lookup(`.${extension}`);

    if (!mimeType) return 'document';

    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';

    return 'document';
  }

  async saveFile({
    file,
    module,
    userId,
  }: {
    file: File;
    module: Module;
    userId?: number;
  }): Promise<IPostSaveFileResponse> {
    const hash = randomUUID();

    const extension = path
      .extname(file.originalname)
      .substring(1);
    const fileName = `${hash}.${extension}`;

    await this.storageService.saveFile({
      file,
      module,
      filename: fileName,
    });

    const mimeType = mime.lookup(`.${extension}`) || 'application/octet-stream';

    const fileEntity: Omit<
      IFileEntity,
      'id' | 'createdAt'
    > = {
      hash,
      extension,
      originalName: file.originalname,
      mimeType,
      fileSize: file.size,
      module,
      userId,
      isReceived: true,
      type: this.getFileType(extension),
      deletedAt: null,
    };
    const entity =
      await this.fileRepository.insertFile(fileEntity);
    return {
      entity,
      url: this.getFileUrl(entity),
    };
  }

  async saveFileByUrl({
    url,
    module,
    userId,
    originalName = '',
  }: {
    url: string;
    module: Module;
    userId: number;
    originalName?: string;
  }): Promise<IFileEntity> {
    const extension =
      path.extname(url).substring(1) || 'unknown';
    const hash = randomUUID();

    const fileName = `${hash}.${extension}`;
    const modulePath = path.join(module, fileName);

    await this.storageService.saveFileFromUrl(
      url,
      modulePath,
    );

    const fileSize = 0; // TODO: Get actual file size from saved file
    const finalOriginalName =
      originalName || path.basename(url);
    const mimeType = mime.lookup(`.${extension}`) || 'application/octet-stream';

    const fileEntity: Omit<
      IFileEntity,
      'id' | 'createdAt'
    > = {
      hash,
      extension,
      originalName: finalOriginalName,
      mimeType,
      fileSize,
      module,
      userId,
      isReceived: true,
      type: this.getFileType(extension),
      deletedAt: null,
    };

    return this.fileRepository.insertFile(fileEntity);
  }

  async deleteFile(
    id: string,
  ): Promise<{ success: boolean; id: string }> {
    const file = await this.fileRepository.getFileById(id);

    const filePath = path.join(
      file.module,
      `${file.hash}.${file.extension}`,
    );

    await this.storageService.deleteFile(filePath);

    return this.fileRepository.deleteFile(id);
  }

  async getFileById(id: string): Promise<IFileEntity> {
    return this.fileRepository.getFileById(id);
  }

  async getFiles(params: {
    search?: string;
    module?: Module;
    page?: number;
    pageSize?: number;
    userId?: number;
  }) {
    return this.fileRepository.getFiles(params);
  }

  async getFilesByModule(
    module: Module,
    params?: {
      page?: number;
      pageSize?: number;
      userId?: number;
    },
  ) {
    return this.fileRepository.getFilesByModule(
      module,
      params,
    );
  }
  private getFileUrl(entity: IFileEntity): string {
    return `${this.configService.get('baseUrl')}/${this.configService.get('upload.folderBase')}/${entity.module}/${entity.hash}.${entity.extension}`;
  }
}