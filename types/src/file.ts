export type Module = "user" | "posts";

export interface IFileEntity {
    id: string;
    createdAt: string;
    deletedAt: string | null;
    hash: string;
    extension: string;
    originalName: string;
    mimeType: string;
    fileSize: number;
    module: Module;
    userId?: number;
    isReceived: boolean;
    type: "image" | "document" | "video" | "audio";
}
