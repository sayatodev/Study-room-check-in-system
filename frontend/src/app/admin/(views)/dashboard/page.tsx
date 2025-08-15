"use client";

import { Admin_CurrentUsersView } from "../_components/views/currentUsers";
import { Admin_DailyEntryExitView } from "../_components/views/dailyEntryExit";
import { Admin_UsersGraphView } from "../_components/views/usersGraph";

import { useActiveView } from "../_providers/ActiveViewProvider";

export default function Admin_Dashboard() {
    useActiveView("dashboard");

    return (
        <>
            <Admin_CurrentUsersView />
            <Admin_DailyEntryExitView />
            <Admin_UsersGraphView />
        </>
    );
}
