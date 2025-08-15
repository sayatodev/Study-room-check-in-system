import { SupabaseClient, createClient } from "@supabase/supabase-js";
import { SupabaseDb } from "./types/supabase";
import { CONFIG } from "./config";
import bcrypt from "bcrypt";

const saltRounds = 12;

export default class DatabaseConnection {
    client: SupabaseClient<SupabaseDb, "public", SupabaseDb["public"]>;

    constructor() {
        if (!process.env.DB_API_URL || !process.env.DB_SERVICE_KEY) {
            throw new Error("Missing Env variables");
        }
        const supaClient = createClient<SupabaseDb>(
            process.env["DB_API_URL"],
            process.env["DB_SERVICE_KEY"]
        );
        this.client = supaClient;
    }

    async healthCheck() {
        const { data, error } = await this.client
            .from("students")
            .select("pyccode")
            .limit(1);
        if (error) throw error;
        return data.length && "pyccode" in data[0] && data[0].pyccode.length;
    }

    async authorizeDevice(rfid: string) {
        const { data, error } = await this.client.rpc("authorize_device", {
            _rfid: rfid,
        });
        if (error) throw error;
        return data;
    }

    async getUser(pyccode: string) {
        const { data, error } = await this.client
            .from("students")
            .select("*")
            .eq("pyccode", pyccode)
            .eq("schyear", CONFIG.current_schyear)
            .limit(1);
        if (error) throw error;
        return data;
    }

    async getCard(rfid: string) {
        const { data, error } = await this.client.rpc("get_card", {
            _rfid: rfid,
        });
        if (error) throw error;
        return data;
    }

    async getCards() {
        const { data, error } = await this.client.rpc("get_cards");
        if (error) throw error;
        return data;
    }

    async getStatus(rfid: string) {
        const { data, error } = await this.client.rpc("get_status", {
            _rfid: rfid,
        });
        if (error) throw error;
        return data;
    }

    async getCurrentUserCards() {
        const { data, error } = await this.client.rpc("get_current_users");
        if (error) throw error;
        return data;
    }

    async createRecord({
        rfid,
        timestamp,
        operation,
    }: {
        rfid: string;
        timestamp: string;
        operation: SupabaseDb["public"]["Enums"]["record_op"];
    }) {
        const { data, error } = await this.client.rpc("insert_record", {
            _rfid: rfid,
            _timestamp: timestamp,
            _operation: operation,
        });
        if (error) throw error;
        const { pyccode, cls, clsnum, ename, status, duration } = data[0];
        return {
            user: { pyccode, cls, clsnum, ename },
            card: { rfid, pyccode, status },
            info: { timestamp, duration },
        };
    }

    async getLeaderboard(options: ILeaderboardOptions) {
        const current = new Date();
        if (options.period === "FULL") {
            const { data, error } = await this.client.rpc("get_leaderboard", {
                from_idx: options.fromIndex,
                to_idx: options.toIndex,
                filter_forms: options.forms,
            });
            if (error) throw error;
            const stat = data.shift();
            // first row returned from db is stat: (pyccode 'STAT', cls 'DATA_COUNT', clsnum <COUNT::int>)
            return {
                rows_count: stat?.clsnum,
                data: data,
            };
        } else {
            let periodStart: Date;
            switch (options.period) {
                case "WEEK":
                    periodStart = new Date(
                        Date.now() - 7 * 24 * 60 * 60 * 1000 // 7 days
                    );
                    break;
                case "MONTH":
                    periodStart = new Date(
                        Date.now() - 30 * 24 * 60 * 60 * 1000 // 30 days
                    );
                    break;
                case "SCH_YEAR":
                    periodStart = new Date(
                        current.getMonth() > 8
                            ? current.getFullYear()
                            : current.getFullYear() - 1,
                        9,
                        1
                    );
                    break;
                default:
                    throw new Error("Invalid period options");
            }
            const { data, error } = await this.client.rpc(
                "get_partial_leaderboard",
                {
                    from_time: periodStart.toISOString(),
                    to_time: current.toISOString(),
                    from_idx: options.fromIndex,
                    to_idx: options.toIndex,
                    filter_forms: options.forms,
                }
            );
            if (error) throw error;
            const stat = data.shift();
            // first row returned from db is stat: (pyccode 'STAT', cls 'DATA_COUNT', clsnum <COUNT::int>)
            return {
                rows_count: stat?.clsnum,
                data: data,
            };
        }
    }

    private async _admin_login(creds: { username: string; password: string }) {
        const { username, password } = creds;
        const { data, error } = await this.client
            .from("admins")
            .select("passwordHash")
            .eq("username", username)
            .limit(1);
        if (error) throw error;
        if (!data.length) throw new Error("No such username");
        const savedHash = data[0].passwordHash;
        const match = await bcrypt.compare(password, savedHash);
        if (!match) throw new Error("Password mismatch");
        return true;
    }

    // Should not exist in any api routes for security.
    private async _admin_createAccount(creds: {
        username: string;
        password: string;
    }) {
        const { username, password } = creds;
        const hash = await bcrypt.hash(password, saltRounds);
        const { error } = await this.client.from("admins").insert({
            username: username,
            passwordHash: hash,
        });
        if (error) throw error;
    }

    private async _admin_getSummary(options: { period?: string }) {
        let { period } = options;
        if (!period) period = "daily";
        if (!["hourly", "daily"].includes(period)) period = "daily";
        const now = new Date();
        let dayStart = new Date();
        dayStart.setUTCHours(19, 0, 0, 0); // 3am hkt
        if (dayStart > now) {
            dayStart = new Date(dayStart.getTime() - 1000 * 60 * 60 * 24);
        }
        const hourStart = new Date(now.getTime() - 1000 * 60 * 60); // -1h
        const start = period === "daily" ? dayStart : hourStart;
        console.log(start, now);
        const { count: countIn } = await this.client
            .from("records")
            .select("*", { count: "exact", head: true })
            .in("operation", ["IN", "MAN_IN"])
            .gt("timestamp", start.toISOString())
            .lt("timestamp", now.toISOString());
        const { count: countOut } = await this.client
            .from("records")
            .select("*", { count: "exact", head: true })
            .in("operation", ["OUT", "MAN_OUT"])
            .gt("timestamp", start.toISOString())
            .lt("timestamp", now.toISOString());

        return { countIn, countOut };
    }

    private async _admin_getChartData() {
        const { data, error } = await this.client.rpc(
            "admin_get_usage_chart_data"
        );
        if (error) throw error;
        return data;
    }

    private async _admin_getRecentLogs(options: { size?: number } = {}) {
        const { data, error } = await this.client.rpc("admin_get_recent_logs", {
            size: options.size ?? 50,
        });
        if (error) throw error;
        return data;
    }

    private async _admin_getAnalytics() {
        const { data, error } = await this.client.rpc("admin_get_analytics");
        if (error) throw error;
        return data;
    }

    private async _admin_deleteRecord(id: number) {
        const { count, error } = await this.client
            .from("records")
            .delete({ count: "exact" })
            .eq("id", id);
        if (error) throw error;
        return count;
    }

    private async _admin_patchRecord(id: number, body: IUpdateRecordOptions) {
        const { count, error } = await this.client
            .from("records")
            .update(body, { count: "exact" })
            .eq("id", id);
        if (error) throw error;
        return count;
    }

    get admin() {
        return {
            login: (options: { username: string; password: string }) =>
                this._admin_login(options),
            createAccount: (options: { username: string; password: string }) =>
                this._admin_createAccount(options),
            getSummary: (options: { period: string }) =>
                this._admin_getSummary(options),
            getChartData: () => this._admin_getChartData(),
            getRecentLogs: (options: { size?: number } = {}) =>
                this._admin_getRecentLogs(options),
            getAnalytics: () => this._admin_getAnalytics(),
            deleteRecord: (id: number) => this._admin_deleteRecord(id),
            patchRecord: (id: number, body: IUpdateRecordOptions) =>
                this._admin_patchRecord(id, body),
        };
    }
}

interface ILeaderboardOptions {
    period?: "FULL" | "WEEK" | "MONTH" | "SCH_YEAR";
    forms?: ("1" | "2" | "3" | "4" | "5" | "6")[];
    fromIndex: number;
    toIndex: number;
}

interface IUpdateRecordOptions {
    operation?:
        | "IN"
        | "OUT"
        | "MAN_IN"
        | "MAN_OUT"
        | "NO_OP"
        | "TIMEOUT"
        | undefined;
    rfid?: string | undefined;
    timestamp?: string | undefined;
}
