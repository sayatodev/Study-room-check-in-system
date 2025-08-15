"use client";

import { Admin_RecentLogs } from "../_components/views/recentLogs";

import { useActiveView } from "../_providers/ActiveViewProvider";

export default function Admin_Records() {
    useActiveView("records");

    return (
        <>
            <Admin_RecentLogs />
        </>
    );
}
