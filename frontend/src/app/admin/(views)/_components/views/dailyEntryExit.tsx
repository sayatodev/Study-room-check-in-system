import { handleApiResponse } from "@/util/apiResponseHandler";
import { toNameCase } from "@/util/stringUtils";
import { useEffect, useState } from "react";

import styles from "./views.module.css";
import { useErrorHandler } from "@/shared/_components/ErrorBox";

export function Admin_DailyEntryExitView(props: {}) {
    const { displayError } = useErrorHandler();

    const [data, setData] = useState({
        countIn: null as null | number,
        countOut: null as null | number,
    });

    function fetchData() {
        fetch(`${process.env["API_URL"]}/admin/stats/summary?period=day`, {
            credentials: "include",
        })
            .then(handleApiResponse)
            .then((data: { countIn: number; countOut: number }) => {
                setData(data);
            })
            .catch((err) => {
                displayError(err);
            });
    }

    useEffect(fetchData, []);

    return (
        <div className={styles.card}>
            <div className={styles.heading}>Daily Stats</div>
            <div className={styles.body}>
                Today&apos;s entry: {data.countIn ?? "..."}
                <br />
                Today&apos;s exit: {data.countOut ?? "..."}
            </div>
        </div>
    );
}
