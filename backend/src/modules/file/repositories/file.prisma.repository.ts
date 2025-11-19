import { Injectable } from '@nestjs/common';
import { Exact } from '@global-types/exact';
import { IFileEntity, Module } from '@global-types/file';
import { FileRepositoryContract } from './file.repository.contract';
import { PrismaService } from 'src/prisma/prisma.service';
import { Prisma, Module as PrismaModule } from '@prisma/client';

@Injectable()
export class FilePrismaRepository implements Exact<FilePrismaRepository, FileRepositoryContract> {
    constructor(private readonly prisma: PrismaService) { }

    async insertFile(file: Omit<IFileEntity, 'id' | 'createdAt'>): Promise<IFileEntity> {
        const created = await this.prisma.file.create({
            data: {
                hash: file.hash,
                extension: file.extension,
                originalName: file.originalName,
                mimeType: file.mimeType,
                fileSize: file.fileSize,
                module: this.mapModuleToEnum(file.module),
                userId: file.userId,
                isReceived: file.isReceived,
                type: file.type,
                deletedAt: file.deletedAt ? new Date(file.deletedAt) : null,
            },
        });

        return this.mapToEntity(created);
    }

    async updateFile(id: string, data: Partial<IFileEntity>): Promise<IFileEntity> {
        const updateData: Prisma.FileUpdateInput = {};

        if (data.hash !== undefined) updateData.hash = data.hash;
        if (data.extension !== undefined) updateData.extension = data.extension;
        if (data.originalName !== undefined) updateData.originalName = data.originalName;
        if (data.mimeType !== undefined) updateData.mimeType = data.mimeType;
        if (data.fileSize !== undefined) updateData.fileSize = data.fileSize;
        if (data.module !== undefined) updateData.module = this.mapModuleToEnum(data.module);
        if (data.userId !== undefined) updateData.userId = data.userId;
        if (data.isReceived !== undefined) updateData.isReceived = data.isReceived;
        if (data.type !== undefined) updateData.type = data.type;
        if (data.deletedAt !== undefined) {
            updateData.deletedAt = data.deletedAt ? new Date(data.deletedAt) : null;
        }

        const updated = await this.prisma.file.update({
            where: { id },
            data: updateData,
        });

        return this.mapToEntity(updated);
    }

    async deleteFile(id: string): Promise<{ success: boolean; id: string }> {
        // Soft delete by updating deletedAt
        await this.prisma.file.update({
            where: { id },
            data: {
                deletedAt: new Date(),
            },
        });

        return { success: true, id };
    }

    async getFileById(id: string): Promise<IFileEntity> {
        const file = await this.prisma.file.findUnique({
            where: { id },
        });

        if (!file) {
            throw new Error(`File with ID ${id} not found`);
        }

        return this.mapToEntity(file);
    }

    async getFileByHash(hash: string): Promise<IFileEntity | null> {
        const file = await this.prisma.file.findFirst({
            where: {
                hash,
                deletedAt: null,
            },
        });

        if (!file) {
            return null;
        }

        return this.mapToEntity(file);
    }

    async getFiles({
        search,
        module,
        page = 1,
        pageSize = 10,
        userId,
    }: {
        search?: string;
        module?: Module;
        page?: number;
        pageSize?: number;
        userId?: number;
    }): Promise<{
        data: IFileEntity[];
        metadata: {
            hasNextPage: boolean;
            hasPreviousPage: boolean;
            lastPage: number;
            total: number;
            page: number;
        };
    }> {
        const where: Prisma.FileWhereInput = {
            deletedAt: null,
        };

        if (search) {
            where.OR = [
                { originalName: { contains: search, mode: 'insensitive' } },
                { hash: { contains: search, mode: 'insensitive' } },
            ];
        }

        if (module) {
            where.module = this.mapModuleToEnum(module);
        }

        if (userId !== undefined) {
            where.userId = userId;
        }

        const skip = (page - 1) * pageSize;
        const take = pageSize;

        const [files, total] = await Promise.all([
            this.prisma.file.findMany({
                where,
                skip,
                take,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.file.count({ where }),
        ]);

        const lastPage = Math.ceil(total / pageSize);
        const hasNextPage = page * pageSize < total;
        const hasPreviousPage = page > 1;

        return {
            data: files.map((file) => this.mapToEntity(file)),
            metadata: {
                hasNextPage,
                hasPreviousPage,
                lastPage,
                total,
                page,
            },
        };
    }

    async getFilesByModule(
        module: Module,
        {
            page = 1,
            pageSize = 10,
            userId,
        }: {
            page?: number;
            pageSize?: number;
            userId?: number;
        } = {},
    ): Promise<{
        data: IFileEntity[];
        metadata: {
            hasNextPage: boolean;
            hasPreviousPage: boolean;
            lastPage: number;
            total: number;
            page: number;
        };
    }> {
        const where: Prisma.FileWhereInput = {
            module: this.mapModuleToEnum(module),
            deletedAt: null,
        };

        if (userId !== undefined) {
            where.userId = userId;
        }

        const skip = (page - 1) * pageSize;
        const take = pageSize;

        const [files, total] = await Promise.all([
            this.prisma.file.findMany({
                where,
                skip,
                take,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.file.count({ where }),
        ]);

        const lastPage = Math.ceil(total / pageSize);
        const hasNextPage = page * pageSize < total;
        const hasPreviousPage = page > 1;

        return {
            data: files.map((file) => this.mapToEntity(file)),
            metadata: {
                hasNextPage,
                hasPreviousPage,
                lastPage,
                total,
                page,
            },
        };
    }

    private mapToEntity(file: any): IFileEntity {
        return {
            id: file.id,
            createdAt: file.createdAt.toISOString(),
            deletedAt: file.deletedAt ? file.deletedAt.toISOString() : null,
            hash: file.hash,
            extension: file.extension,
            originalName: file.originalName,
            mimeType: file.mimeType,
            fileSize: file.fileSize,
            module: this.mapEnumToModule(file.module),
            userId: file.userId,
            isReceived: file.isReceived,
            type: file.type as "image" | "document" | "video" | "audio",
        };
    }

    private mapModuleToEnum(module: Module): PrismaModule {
        const moduleMap: Record<Module, PrismaModule> = {
            user: 'USER',
            posts: 'POSTS',
        };
        return moduleMap[module];
    }

    private mapEnumToModule(module: PrismaModule): Module {
        const moduleMap: Record<PrismaModule, Module> = {
            USER: 'user',
            POSTS: 'posts',
        };
        return moduleMap[module];
    }
}

