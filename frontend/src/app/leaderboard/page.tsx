"use client";

import { useCallback, useEffect, useState } from "react";
import PeriodSelector from "./_components/_periodSelector";
import LeaderboardPodium from "./_components/_podium";
import LeaderboardList from "./_components/_leaderboardList";
import { handleApiResponse } from "@/util/apiResponseHandler";
import { Pagination } from "react-bootstrap";

import styles from "./page.module.css";
import flow from "@/shared/styles/flow.module.css";

export type LeaderboardPeriod = "FULL" | "WEEK" | "MONTH" | "SCH_YEAR";

export default function Leaderboard() {
    const [period, setPeriod] = useState<LeaderboardPeriod>("FULL");
    const [page, setPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);
    const defaultForms = ["1", "2", "3", "4", "5", "6"];
    const [filterForms, setFilterForms] = useState<string[]>(defaultForms);
    const [leaderboardData, setLeaderboardData] = useState<
        | {
              pyccode: string;
              cls: string;
              clsnum: number;
              ename: string;
              usage_time: number;
          }[]
        | null
    >(null);
    const periodSelectorCallback = (value: LeaderboardPeriod) => {
        setPeriod(value);
        setPage(0);
        console.log("Period set to", value);
    };

    useEffect(() => {
        setLeaderboardData(null);
        const fromIdx = page * 10;
        const toIdx = fromIdx + 10;
        fetch(
            `${process.env["API_URL"]}/leaderboard?` +
                `period=${period}` +
                `&forms=${filterForms.join(",")}` +
                `&from=${fromIdx}` +
                `&to=${toIdx}`
        )
            .then(handleApiResponse)
            .then(({ rows_count, data }) => {
                console.log("total pages", rows_count);
                setTotalPages(Math.ceil(rows_count / 10));
                setLeaderboardData(data);
            });
    }, [page, period, filterForms]);

    return (
        <div className={flow.normal}>
            <div className={flow.container}>SPYC Study Hours Leaderboard</div>
            <PeriodSelector
                callback={periodSelectorCallback}
                selected={period}
            />
            {page === 0 ? (
                <>
                    <LeaderboardPodium data={leaderboardData} />
                    <LeaderboardList
                        start={3}
                        data={leaderboardData?.slice(3) || null}
                    />
                </>
            ) : (
                <>
                    <LeaderboardList start={page * 10} data={leaderboardData} />
                </>
            )}
            <div data-bs-theme="cobalt" className={styles.paginationContainer}>
                {totalPages > 0
                    ? getPagination(totalPages, page, setPage)
                    : null}
            </div>
        </div>
    );
}

function getPagination(
    totalLength: number,
    activeIdx: number,
    callback: (n: number) => void
) {
    const firstIdx = 0;
    const lastIdx = totalLength - 1;

    const config = {
        availableSkips: 3,
    };
    // Capping displayStartIdx to >= 0, disaplayEndIdx to <= lastIdx
    const displayStartIdx = Math.max(
        activeIdx - config.availableSkips,
        firstIdx
    );
    const displayEndIdx = Math.min(activeIdx + config.availableSkips, lastIdx);

    const lengthToDisplay = displayEndIdx - displayStartIdx + 1;

    const mainItems = [...new Array(lengthToDisplay)].map((_, i) => {
        i = i + displayStartIdx; // displayStartIdx, displayStartIdx + 1, displayStartIdx + 2 ...;
        return (
            <Pagination.Item
                key={i}
                active={i === activeIdx}
                onClick={() => callback(i)}
            >
                {i + 1}
            </Pagination.Item>
        );
    });

    const itemFirst = (
        <Pagination.Item
            key={"first"}
            active={activeIdx === firstIdx}
            onClick={() => callback(firstIdx)}
        >
            {firstIdx + 1}
        </Pagination.Item>
    );
    const itemLast = (
        <Pagination.Item
            key={"last"}
            active={activeIdx === lastIdx}
            onClick={() => callback(lastIdx)}
        >
            {lastIdx + 1}
        </Pagination.Item>
    );

    return (
        <Pagination>
            <Pagination.First
                key="pag-first"
                disabled={activeIdx === firstIdx}
                onClick={() => callback(firstIdx)}
            />
            <Pagination.Prev
                key="pag-prev"
                disabled={activeIdx === firstIdx}
                onClick={() => callback(activeIdx - 1)}
            />

            {displayStartIdx + 1 >= 2 && itemFirst}
            {displayStartIdx + 1 >= 3 && <Pagination.Ellipsis />}

            {...mainItems}

            {displayEndIdx + 1 <= totalLength - 2 && <Pagination.Ellipsis />}
            {displayEndIdx + 1 <= lastIdx && itemLast}

            <Pagination.Next
                key="pag-next"
                disabled={activeIdx === lastIdx}
                onClick={() => callback(activeIdx + 1)}
            />
            <Pagination.Last
                key="pag-last"
                disabled={activeIdx === lastIdx}
                onClick={() => callback(lastIdx)}
            />
        </Pagination>
    );
}
