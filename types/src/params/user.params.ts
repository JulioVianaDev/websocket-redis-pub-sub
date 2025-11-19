import { RoleType } from "../user"
export interface GetUsersParams {
    page?: number;
    pageSize?: number;
    search?: string;
    role?: RoleType | "ALL";
}