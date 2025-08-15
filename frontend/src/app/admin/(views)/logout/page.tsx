"use client";

import { redirect } from "next/navigation";
import { useEffect, useState } from "react";

export default function Admin_LogoutPage() {
    const [signedOut, setSignedOut] = useState(false);

    useEffect(() => {
        if (signedOut) {
            redirect("/admin");
        }
    }, [signedOut]);

    fetch(`${process.env["API_URL"]}/admin/logout`, {
        method: "POST",
        credentials: "include",
    }).then((response) => {
        const cookies = document.cookie.split(";");

        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i];
            const eqPos = cookie.indexOf("=");
            const name = eqPos > -1 ? cookie.substring(0, eqPos) : cookie;
            document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
        }

        if (!response.ok) {
            alert("Signed out with errors.");
        }

        setSignedOut(true);
    });

    return <></>;
}
