
import { Module } from '@global-types/file';
import {
    File,
} from '@nest-lab/fastify-multer';
export interface StorageProviderInterface {
    saveFile(payload: { file: File, filename: string, module: Module }): Promise<string>;
    saveFileFromUrl(url: string, destinationPath: string): Promise<string>;
    deleteFile(filePath: string): Promise<boolean>;
    exists(filePath: string): Promise<boolean>;
}