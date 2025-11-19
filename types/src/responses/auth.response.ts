import { IUserEntity } from "../user"

export interface IAuthLoginResponse {
  token: string
  id: string
  user: IUserEntity
}
