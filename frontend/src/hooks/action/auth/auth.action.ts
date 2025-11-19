import { API_ROUTES } from "@/api";
import api from "@/axios/axios.v1";
import { CreateUserBodyRequest } from "@global-types/body-requests/user.body-request";
import { ILoginBodyRequest } from "@global-types/body-requests/auth.body-request";
import { IAuthLoginResponse } from "@global-types/responses/auth.response";
import { convertObjectToFormData } from "../convertObjectToFormData";

export const registerUserAction = async (
    payload: CreateUserBodyRequest,
): Promise<IAuthLoginResponse> => {
    const { file, ...restPayload } = payload;

    const formData = convertObjectToFormData(
        restPayload,
        file ? [file] : undefined,
    );

    const response = await api.post<IAuthLoginResponse>(
        API_ROUTES.AUTH.REGISTER,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        },
    );
    return response;
};

export const loginUserAction = async (
    payload: ILoginBodyRequest,
): Promise<IAuthLoginResponse> => {
    const response = await api.post<IAuthLoginResponse>(
        API_ROUTES.AUTH.LOGIN,
        payload,
    );
    return response;
};