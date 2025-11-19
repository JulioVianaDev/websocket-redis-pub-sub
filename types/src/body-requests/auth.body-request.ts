
export interface ILoginBodyRequest {
    email: string;
    password: string;
}
export interface IRegisterBodyRequest {
  name: string
  email: string
  password: string
  file?: File
}