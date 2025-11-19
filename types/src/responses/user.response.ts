import { UserTypeReturn } from "../user";
export interface GetUsersResponse {
    data: UserTypeReturn[];
    metadata: {
        page: number;
        search: string;
        hasNextPage: boolean;
        total: number;
        hasPreviousPage: boolean;
    };
}

export type UpdateOrCreateUserResponse = UserTypeReturn;

export type GetUserByIdResponse = UserTypeReturn | null;
