"use client";

import { join, secondsToReadable, toNameCase } from "@/util/stringUtils";
import { LeaderboardPeriod } from "../page";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import styles from "../page.module.css";

interface LeaderboardUser {
    pyccode: string;
    cls: string;
    clsnum: number;
    ename: string;
    usage_time: number;
}

interface ILeaderboardPodiumProps {
    start: number;
    data: LeaderboardUser[] | null;
}
export default function LeaderboardList({
    start,
    data,
}: ILeaderboardPodiumProps) {
    if (data === null) {
        // no data yet... show skeleton
        return (
            <div className={styles.leaderboardListContainer}>
                {[...new Array(10).fill(<LeaderboardSkeletonItem />)]}
            </div>
        );
    }
    return (
        <div className={styles.leaderboardListContainer}>
            {data.map((datum, i) => (
                <LeaderboardItem
                    key={`LB ${datum.pyccode}`}
                    rank={start + i}
                    user={datum}
                />
            ))}
        </div>
    );
}
function LeaderboardItem(props: { rank: number; user?: LeaderboardUser }) {
    if (!props.user) return null;
    return (
        <div className={styles.leaderboardItem}>
            <div className={styles.leaderboardItemBadge}>{props.rank}</div>
            <div>
                {props.user.cls}({props.user.clsnum})
            </div>
            <div>{toNameCase(props.user.ename)}</div>
            <div>{secondsToReadable(props.user.usage_time)}</div>
        </div>
    );
}
function LeaderboardSkeletonItem() {
    const widths = ["50%", "60%", "70%", "80%", "90%"];
    const getRandomWidth = () => widths[Math.floor(5 * Math.random())];

    return (
        <SkeletonTheme
            baseColor="#515C6D"
            highlightColor="#646E7D"
            inline
            width={getRandomWidth()}
            height=".9em"
        >
            <div className={styles.leaderboardItem}>
                <Skeleton />
                <Skeleton />
                <Skeleton />
                <Skeleton />
            </div>
        </SkeletonTheme>
    );
}
