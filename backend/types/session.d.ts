declare module "express-session" {
    interface SessionData {
        user: {
            isAdmin?: boolean;
            username?: string;
        };
        deviceIsAuthorized?: boolean;
        authorizerRfid?: string;
    }
}

export {};
