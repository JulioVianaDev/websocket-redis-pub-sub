import { IFileEntity } from "../file";

export type IPostSaveFileResponse = {
    entity: IFileEntity,
    url: string,
}