import styles from "./layout.module.css";
import { Admin_Sidebar } from "./_components/layout/sidebar";
import { ReactNode } from "react";
import ActiveViewProvider from "./_providers/ActiveViewProvider";

export default function Admin_Layout(props: { children: ReactNode }) {
    return (
        <div className={styles.layout}>
            <div className={styles.header}>
                <div className={styles.title}>
                    SPYC Study Room Check-in System Admin Panel
                </div>
            </div>
            <ActiveViewProvider>
                <div className={styles.main}>
                    <Admin_Sidebar />
                    <div className={styles.workspace}>{props.children}</div>
                </div>
            </ActiveViewProvider>
        </div>
    );
}
