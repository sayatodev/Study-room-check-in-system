import type { RequestCookie } from "next/dist/compiled/@edge-runtime/cookies";
import { NextResponse, type NextRequest } from "next/server";

const backendUrl = process.env["API_URL"] as string;

interface IValidateOptions {
    sid: string | RequestCookie;
    origin: string | null;
}

class Backend {
    static async validate({ sid, origin }: IValidateOptions) {
        console.log("sid", sid);
        const res = await fetch(`${backendUrl}/admin/validate`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Cookie: `connect.sid=${sid}`,
                Origin: origin ?? "",
            },
            credentials: "include",
        });
        const isAdmin = res.ok;
        return isAdmin;
    }
}

export async function middleware(request: NextRequest) {
    console.log("Running middleware.");
    const sid = request.cookies.get("connect.sid");
    const origin = request.headers.get("host");
    if (!sid || !sid.value) {
        return Response.json(
            { success: false, message: "Authentication failed" },
            { status: 401 }
        );
    }

    const isAdmin = await Backend.validate({ sid: sid.value, origin });
    if (!isAdmin) {
        return Response.json(
            { success: false, message: "Forbidden" },
            { status: 403 }
        );
    }

    return NextResponse.next();
}

export const config = {
    matcher: "/admin/:path+",
};
