import {
    type Application,
    type RequestHandler,
    type Request,
    type Response,
} from "express";
import type DatabaseConnection from "./db";

/* ========= MIDDLEWARE ========= */

export const isAuthenticatedAdmin: RequestHandler = (req, res, next) => {
    if (req.session.user && req.session.user.isAdmin) next();
    else
        res.status(401).send({
            error: "Unauthorized",
            code: "E_NOT_AUTHENTICATED",
        });
};

/* ========= ROUTES ========= */

export function initAdminRoutes(app: Application, db: DatabaseConnection) {
    app.get(
        "/admin/stats/:resource",
        isAuthenticatedAdmin,
        async (req, res) => {
            const resource = req.params.resource as string;
            if (!resource) return res.status(400).send();

            try {
                switch (resource) {
                    case "summary":
                        if (typeof req.query.period !== "string") {
                            return res.status(400).send();
                        }
                        await AdminStats.with(req, res, db).getSummary(
                            req.query?.period
                        );
                        return;

                    case "usersChart":
                        await AdminStats.with(req, res, db).getChartData();
                        return;

                    case "recentLogs":
                        if (
                            !(typeof req.query.size === "string") &&
                            !(typeof req.query.size === "undefined")
                        ) {
                            return res.status(400).send();
                        }
                        await AdminStats.with(req, res, db).getRecentLogs(
                            req.query?.size
                        );
                        return;

                    case "analytics":
                        await AdminStats.with(req, res, db).getAnalytics();
                        return;

                    default:
                        // unknown resource
                        return res.status(400).send({
                            error: "Invalid parameters",
                            code: "E_INVAILD_REQUEST_PARAMS",
                        });
                }
            } catch (e) {
                console.error(e);
                return res.status(500).send(e);
            }
        }
    );

    app.delete("/records/:id", isAuthenticatedAdmin, async (req, res) => {
        const _id: any = req.params.id ?? "";
        const id = Number(_id);
        if (isNaN(id))
            return res.status(400).send({
                error: "Invalid parameters",
                code: "E_INVAILD_REQUEST_PARAMS",
            });

        try {
            const deletedCount = await db.admin.deleteRecord(id);
            return res.status(200).send({ deletedCount });
        } catch (e) {
            console.error(e);
            return res.status(500).send(e);
        }
    });

    app.patch("/records/:id", isAuthenticatedAdmin, async (req, res) => {
        const _id: any = req.params.id ?? "";
        const id = Number(_id);
        if (isNaN(id))
            return res.status(400).send({
                error: "Invalid parameters",
                code: "E_INVAILD_REQUEST_PARAMS",
            });

        const changes = req.body;
        if (typeof changes !== "object")
            return res.status(400).send({
                error: "Invalid parameters",
                code: "E_INVAILD_REQUEST_PARAMS",
            });

        for (const key in changes) {
            if (!["id", "operation", "rfid", "timestamp"].includes(key)) {
                return res.status(400).send({
                    error: "Invalid parameters",
                    code: "E_INVAILD_REQUEST_PARAMS",
                });
            }
        }

        try {
            const patchedCount = await db.admin.patchRecord(id, changes);
            return res.status(200).send({ patchedCount });
        } catch (e) {
            console.error(e);
            return res.status(500).send(e);
        }
    });
}

class AdminStats {
    req: Request;
    res: Response;
    db: DatabaseConnection;

    // should not be called directly: AdminStats should be initiated with the static "with" function
    // this is to improve readability of the code
    private constructor(req: Request, res: Response, db: DatabaseConnection) {
        this.req = req;
        this.res = res;
        this.db = db;
    }

    static with(req: Request, res: Response, db: DatabaseConnection) {
        // initialize new AdminStats instance with given args
        return new AdminStats(req, res, db);
    }

    async getSummary(period?: string) {
        const data = await this.db.admin.getSummary({
            period: period ?? "daily",
        });
        return this.res.status(200).send(data);
    }

    async getChartData() {
        const data = await this.db.admin.getChartData();
        return this.res.status(200).send(data);
    }

    async getRecentLogs(size?: string) {
        const data = await this.db.admin.getRecentLogs({
            size: size && !isNaN(Number(size)) ? Number(size) : undefined,
        });
        return this.res.status(200).send(data);
    }

    async getAnalytics() {
        const data = await this.db.admin.getAnalytics();
        return this.res.status(200).send(data);
    }
}

export default {
    isAuthenticated: isAuthenticatedAdmin,
    initAdminRoutes,
};
