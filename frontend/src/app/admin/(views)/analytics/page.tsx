"use client";

import { Admin_AnalyticsView } from "../_components/views/analyticsData";

import { useActiveView } from "../_providers/ActiveViewProvider";

export default function Admin_Analytics() {
    useActiveView("analytics");

    return (
        <>
            <Admin_AnalyticsView />
        </>
    );
}
