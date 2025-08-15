declare global {
    namespace NodeJS {
        interface ProcessEnv {
            GITHUB_AUTH_TOKEN: string;
            NODE_ENV: "development" | "production";
            PORT?: string;
            DB_API_URL: string;
            DB_SERVICE_KEY: string;
            SESSION_SECRET: string;
            BE_PORT: string;
            BE_HOST: string;
        }
    }
}

export {};
