import * as dotenv from "dotenv";
import session from "express-session";
import express, { RequestHandler } from "express";

import Admin, { initAdminRoutes } from "./adminRoutes";

import DatabaseConnection from "./db";

dotenv.config({ path: __dirname + "/.env" });

const app = express();
const port = Number(process.env.BE_PORT);
const db = new DatabaseConnection();

// validation tests
function isValidRfid(rfid: string) {
    return /^\d{10}$/.test(rfid);
}

function isValidOperation(op: string) {
    return ["IN", "OUT", "MAN_IN", "MAN_OUT", "NO_OP"].includes(op);
}

/* ========= MIDDLEWARE ========= */
app.use(express.json());
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 1000 * 60 * 60 * 24,
        },
    })
);

// identity check middleware
const isAuthorizedDevice: RequestHandler = (req, res, next) => {
    if (req.session.deviceIsAuthorized) return next();
    if (req.session.user && req.session.user.isAdmin) return next();
    else {
        console.log(
            "Rejected request from",
            req.session.id + ":",
            "\n Unauthorized device"
        );
        res.status(403).send({
            error: "This device is not authorized yet",
            code: "E_DEVICE_NOT_AUTHORIZED",
        });
    }
};

// Add CORS headers (whitelist)
app.use((req, res, next) => {
    const corsWhitelist = [
        "localhost",
        "437500ff-b095-410d-86cb-daec5d149114-00-348u3x2qcpl31.kirk.replit.dev",
    ];
    if (
        req.headers.origin &&
        corsWhitelist.indexOf(
            req.headers.origin.replace(/^http(?:s)?\:\/\//, "").split(":")?.[0]
        ) !== -1
    ) {
        console.log(
            "Allowed fetching",
            req.url,
            "\n from",
            req.sessionID,
            "\n at  ",
            req.headers.origin
        );
        res.header("Access-Control-Allow-Origin", req.headers.origin);
        res.header(
            "Access-Control-Allow-Headers",
            "Origin, X-Requested-With, Content-Type, Accept"
        );
        res.header("Access-Control-Allow-Credentials", "true");
        res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE");
    } else {
        console.log(
            "Disallowed fetching",
            req.url,
            "\n from",
            req.sessionID,
            "\n at  ",
            req.headers.origin
        );
    }
    next();
});

/* ========= ROUTES ========= */

app.get("/", (req, res) => {
    res.send("Backend Server for Study Room Check-in System");
});

app.get("/healthcheck", async (req, res) => {
    try {
        const dbOk = await db.healthCheck();
        return res
            .status(200)
            .send({ server: "ok", supabase: dbOk ? "ok" : "fail" });
    } catch (e) {
        console.error("Supabase healthcheck failed with error\n", e);
        return res.status(200).send({ server: "ok", supabase: "fail" });
    }
});

app.post("/authorize", async (req, res) => {
    try {
        const rfid = req.body.rfid;
        const authorizationSuccess = await db.authorizeDevice(rfid);
        if (authorizationSuccess) {
            req.session.deviceIsAuthorized = true;
            req.session.authorizerRfid = rfid;
            req.session.save(() => {
                console.log("Authorized", req.session.id, "\n with rfid", rfid);
                res.status(200).send("Authorized");
            });
            return;
        } else {
            console.log(
                "Failed to authorize: E_NO_PERMISSION",
                "\n from",
                req.session.id
            );
            return res.status(403).send({
                error: "No permissions.",
                code: "E_NO_PERMISSION",
            });
        }
    } catch (e) {
        console.error(
            "Failed to authorize",
            "\n from",
            req.session.id,
            "\n with error",
            e
        );
        return res
            .status(500)
            .send({ error: "An unknown error occured", code: "E_UNKNOWN" });
    }
});

app.get("/rfids/:id", isAuthorizedDevice, async (req, res) => {
    try {
        const cardMatches = await db.getCard(req.params.id);

        if (!cardMatches.length) {
            // no card matches
            console.log(
                "Unsuccessful rfid lookup for",
                req.params.id,
                "\n by",
                req.session.id
            );
            return res.status(404).send({
                error: "No matches found for given card ID",
                code: "E_NO_MATCH",
            });
        }

        const card = cardMatches[0];
        console.log(
            "Successful rfid lookup for",
            req.params.id,
            "\n by",
            req.session.id
        );
        return res.send(card);
    } catch (e) {
        console.log(
            "Unsuccessful rfid lookup for",
            req.params.id,
            "\n with error",
            e,
            "\n by",
            req.session.id
        );
        return res
            .status(500)
            .send({ error: "An unknown error occurred", code: "E_UNKNOWN" });
    }
});

app.post("/rfids/:id/records", isAuthorizedDevice, async (req, res) => {
    const rfid = req.params.id;
    const operation = req.body.operation;

    if (!isValidRfid(rfid) || !isValidOperation(operation)) {
        // unknown options
        console.log(
            "Failed inserting record: E_INVAILD_REQUEST_BODY",
            "\n from",
            req.session.id
        );
        return res.status(400).send({
            error: "Invalid input",
            code: "E_INVAILD_REQUEST_BODY",
        });
    }

    try {
        const returnData = await db.createRecord({
            rfid,
            operation,
            timestamp: new Date().toISOString(),
        });

        console.log(
            "Inserted",
            operation,
            "record for",
            rfid,
            "\n at",
            returnData.info.timestamp,
            "duration",
            returnData.info.duration,
            "\n from",
            req.session.id
        );
        return res.status(200).send(returnData);
    } catch (e) {
        if (typeof (e as any)?.message === "string") {
            // possible known errors
            switch ((e as any).message as string) {
                case "E_NO_SUCH_CARD":
                    return res.status(404).send({
                        error: "No cards found with given RFID number",
                        code: e,
                    });
                case "E_NO_USER_WITH_CARD":
                    return res.status(405).send({
                        error: "No user found with given RFID number",
                        code: e,
                    });
            }
        }
        // error is not of any known type
        console.error(e);
        console.log(
            "Failed inserting record",
            "\n for",
            rfid,
            "\n from",
            req.session.id,
            "\n with error",
            e
        );
        return res.status(500).send({
            error: "An unknown error has occurred",
            code: "E_UNKNOWN",
        });
    }
});

app.get("/users/@current", isAuthorizedDevice, async (req, res) => {
    try {
        const userCards = await db.getCurrentUserCards();
        const result: {
            pyccode: string;
            studentInfo: {
                pyccode: string;
                cls: string;
                clsnum: number;
                ename: string;
            };
            rfids: string[];
        }[] = [];
        const processed_pyccodes: string[] = [];
        for (const card of userCards) {
            if (card.pyccode in processed_pyccodes) {
                result
                    .find((i) => i.pyccode === card.pyccode)
                    ?.rfids.push(card.rfid);
            } else {
                result.push({
                    pyccode: card.pyccode,
                    studentInfo: {
                        pyccode: card.pyccode,
                        cls: card.cls,
                        clsnum: card.clsnum,
                        ename: card.ename,
                    },
                    rfids: [card.rfid],
                });
                processed_pyccodes.push(card.rfid);
            }
        }

        console.log(
            "Looked up",
            result.length,
            "current users",
            "\n from",
            req.session.id
        );
        return res.send(result);
    } catch (e) {
        console.log(
            "Failed to lookup current users",
            "\n from",
            req.session.id,
            "\n with error",
            e
        );
        return res.status(500).send({
            error: "An unknown error has occurred",
            code: "E_UNKNOWN",
        });
    }
});

app.get("/users/:pyccode", isAuthorizedDevice, async (req, res) => {
    try {
        const userMatches = await db.getUser(req.params.pyccode);

        if (!userMatches.length) {
            console.log(
                "Unsuccessful user lookup: E_NO_MATCH",
                "\n for",
                req.params.pyccode,
                "\n by",
                req.session.id
            );
            return res.status(404).send({
                error: "No users found with given pyccode",
                code: "E_NO_MATCH",
            });
        }
        if (userMatches.length > 1) {
            console.log(
                "Unsuccessful user lookup: E_RFID_CONFLICT",
                "\n for",
                req.params.pyccode,
                "\n by",
                req.session.id
            );
            return res.status(500).send({
                error: "RFID ids conflict",
                code: "E_RFID_CONFLICT",
            });
        }

        const user = userMatches[0];
        console.log(
            "Looked up user",
            user.ename,
            "\n for",
            req.params.pyccode,
            "\n by",
            req.session.id
        );
        return res.send(user);
    } catch (e) {
        console.log(
            "Unsuccessful user lookup for",
            req?.params?.pyccode,
            "\n by",
            req?.session?.id,
            "\n with error",
            e
        );
        return res
            .status(500)
            .send({ error: "An unknown error occured", code: "E_UNKNOWN" });
    }
});

app.get("/leaderboard", async (req, res) => {
    try {
        const options = {
            period: (req.query.period as string)?.toUpperCase() || "FULL",
            forms: (req.query.forms as string)?.split(",") || undefined,
            fromIndex: Number(req.query.from),
            toIndex: Number(req.query.to),
        };

        const isValidPeriod = ["FULL", "WEEK", "MONTH", "SCH_YEAR"].includes(
            options.period
        );
        const areValidForms =
            options.forms === undefined ||
            options.forms.every((f) => /^[1-6]$/.test(f));

        if (
            options.fromIndex === undefined ||
            options.toIndex === undefined ||
            (options.toIndex < options.fromIndex && options.toIndex !== -1) ||
            isNaN(options.fromIndex) ||
            isNaN(options.toIndex) ||
            !isValidPeriod ||
            !areValidForms
        ) {
            console.log("Unsuccessful leaderboard query");
            return res.status(400).send({
                error: "Invalid parameters",
                code: "E_INVAILD_REQUEST_PARAMS",
            });
        }

        const leaderboardData = await db.getLeaderboard({
            period: options.period as "FULL" | "WEEK" | "MONTH" | "SCH_YEAR",
            forms: options.forms as ("1" | "2" | "3" | "4" | "5" | "6")[],
            toIndex: options.toIndex,
            fromIndex: options.fromIndex,
        });
        console.log(
            "Successful leaderboard query",
            "\n returning",
            leaderboardData.data.length,
            "records"
        );
        return res.status(200).send(leaderboardData);
    } catch (e) {
        console.log("Unsuccessful leaderboard query", "\n with error", e);
        return res
            .status(500)
            .send({ error: "An unknown error occured", code: "E_UNKNOWN" });
    }
});

app.post("/admin/login", async (req, res) => {
    async function tryLogin() {
        req.session.user = {};
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).send({
                error: "Invalid input",
                code: "E_INVAILD_REQUEST_BODY",
            });
        }

        const validLogin = await db.admin.login({ username, password });
        if (!validLogin) return res.status(403).send("Forbidden");

        // Successful login, update session data
        req.session.user = {
            isAdmin: true,
            username: username,
        };
        req.session.save(() => {
            res.status(200).send();
        });
        return;
    }
    tryLogin().catch((e) => {
        console.error(e);
        return res
            .status(500)
            .send({ error: "An unknown error occured", code: "E_UNKNOWN" });
    });
});

app.post("/admin/logout", async (req, res) => {
    // Destroy session
    req.session.destroy((err) => {
        if (err) return res.status(500).send;
        return res.status(200).send();
    });
});

app.get("/admin/validate", Admin.isAuthenticated, async (req, res) => {
    // check is done in middleware
    return res.status(200).send();
});

initAdminRoutes(app, db);

/* ========= START SERVICE ========= */

app.listen(port, process.env.BE_HOST, () => {
    console.log(`Backend server listening on port ${port}`);
});
