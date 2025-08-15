"use client";

import { join } from "@/util/stringUtils";
import styles from "./sidebar.module.css";
import Link from "next/link";
import { useActiveViewContext } from "../../_providers/ActiveViewProvider";

const sidebarItems = [
    { key: "dashboard", displayName: "Dashboard" },
    { key: "records", displayName: "Recent Records" },
    { key: "analytics", displayName: "Analytics" },
    { key: "logout", displayName: "Sign Out" },
];

export function Admin_Sidebar() {
    const { activeKey } = useActiveViewContext();
    return (
        <div className={styles.sidebar}>
            {sidebarItems.map(({ key, displayName }) => {
                return (
                    <Link key={key} href={`/admin/${key}`}>
                        <div
                            className={join(
                                styles.item,
                                key === activeKey ? styles.active : ""
                            )}
                        >
                            {displayName}
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}
