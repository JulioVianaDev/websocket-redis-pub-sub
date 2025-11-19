import * as path from 'path';
import * as dotenv from 'dotenv';

export const rootPath = path.resolve(__dirname, "../../../");
dotenv.config({ path: path.resolve(rootPath, ".env") });

export const configuration = async () => ({
    env: process.env.ENV || "local",
    port: parseInt(process.env.PORT || "3000", 10),
    baseUrl: process.env.API_URL,
    database: {
        host: process.env.DATABASE_HOST,
        name: process.env.DATABASE_NAME,
        username: process.env.DATABASE_USER,
        password: process.env.DATABASE_PASSWORD,
        port: parseInt(process.env.DATABASE_PORT || "3306", 10),
    },
    redis: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT || 6379),
    },
    rootPath,
    upload: {
        folderBase: "uploads",
    },
});
