export interface IUserEntity {
    id: string;
    name: string;
    email: string;
    imageUrl: string | null;
    password: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
};
export type UserTypeReturn = Omit<IUserEntity, "password">;

export type RoleType = "USER" | "ADMIN";
