import { create } from "zustand";
import { IUserEntity, RoleType } from "@global-types/user";
import { GetUserByIdResponse } from "@global-types/responses/user.response";
interface AuthUser {
    id: string;
    token: string;
    user: IUserEntity;
}

interface UserStore {
    userAuth: AuthUser | null;
    setUserAuth: (userAuth: AuthUser | null) => void;
    setUser: (userAuth: GetUserByIdResponse | null) => void;
    user: GetUserByIdResponse | null;
}

export const useUserStore = create<UserStore>((set) => ({
    userAuth: JSON.parse(localStorage.getItem("user") || "null"),
    setUserAuth: (userAuth) => {
        if (userAuth) {
            localStorage.setItem("user", JSON.stringify(userAuth));
        } else {
            localStorage.removeItem("user-data");
            localStorage.removeItem("user");
        }
        set({ userAuth });
    },
    user: JSON.parse(localStorage.getItem("user-data") || "null"),
    setUser: (user) => {
        if (user) {
            localStorage.setItem("user-data", JSON.stringify(user));
        } else {
            localStorage.removeItem("user-data");
        }
        set({ user });
    },
}));
