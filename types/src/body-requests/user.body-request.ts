
export interface CreateUserBodyRequest {
    name: string;
    email: string;
    imageUrl?: string;
    cpf?: string;
    password: string;
    file?: File;
    age?: number;
}
export interface UpdateUserBodyRequest {
    name?: string;
    email?: string;
    imageUrl?: string;
    cpf?: string;
    age?: number;
}
