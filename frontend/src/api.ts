export const API_ROUTES = {
    AUTH: {
        LOGIN: "/auth/login",
        REGISTER: "/auth/register",
    },
    USERS: {
        GET: "/users",
        EDIT: (id: string) => `/users/edit/${id}`,
        CREATE: "/users/create",
        DELETE: (id: string) => `/users/delete/${id}`,
        IMPORT_FILE: "/users/import-by-file",
        GET_BY_ID: (id: string) => `/users/${id}`,
        RESET_PASSWORD: (id: string) => `/users/reset-password/${id}`,
    },
    CHATS: {
        GET: "/chats",
        GET_BY_ID: (id: string) => `/chats/${id}`,
        CREATE: "/chats",
        GET_MESSAGES: (id: string) => `/chats/${id}/messages`,
        CREATE_MESSAGE: (id: string) => `/chats/${id}/messages`,
    },
};
