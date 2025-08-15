"use client";

import { secondsToReadable, toNameCase } from "@/util/stringUtils";

import styles from "../page.module.css";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

interface LeaderboardUser {
    pyccode: string;
    cls: string;
    clsnum: number;
    ename: string;
    usage_time: number;
}

interface ILeaderboardPodiumProps {
    data: LeaderboardUser[] | null;
}
export default function LeaderboardPodium({ data }: ILeaderboardPodiumProps) {
    if (data === null) {
        return (
            <div className={styles.podiumContainer}>
                <PodiumItem
                    badgeText="Runner Up"
                    mainClass={styles.second}
                    loading={true}
                />
                <PodiumItem
                    badgeText="Champion"
                    mainClass={styles.champion}
                    loading={true}
                />
                <PodiumItem
                    badgeText="Third Place"
                    mainClass={styles.third}
                    loading={true}
                />
            </div>
        );
    }
    if (data.length < 1) {
        return <div className={styles.podiumContainer}>No data</div>;
    }
    const [first, second, third] = data;
    return (
        <div className={styles.podiumContainer}>
            <PodiumItem
                badgeText="Runner Up"
                mainClass={styles.second}
                user={second}
            />
            <PodiumItem
                badgeText="Champion"
                mainClass={styles.champion}
                user={first}
            />
            <PodiumItem
                badgeText="Third Place"
                mainClass={styles.third}
                user={third}
            />
        </div>
    );
}
function PodiumItem(props: {
    badgeText: string;
    mainClass: string;
    user?: LeaderboardUser;
    loading?: boolean;
}) {
    if (props.loading) {
        const widths = ["50%", "60%", "70%", "80%", "90%"];
        const getRandomWidth = () => widths[Math.floor(5 * Math.random())];
        return (
            <SkeletonTheme
                baseColor="#515C6D"
                highlightColor="#646E7D"
                inline
                height=".9em"
            >
                <div className={props.mainClass}>
                    <div className={styles.podiumItemBody}>
                        <div>
                            <Skeleton width="5ch" />
                        </div>
                        <div>
                            <Skeleton width={getRandomWidth()} />
                        </div>
                        <div>
                            <Skeleton width={getRandomWidth()} />
                        </div>
                    </div>
                    <div className={styles.podiumItemBadge}>
                        {props.badgeText}
                    </div>
                </div>
            </SkeletonTheme>
        );
    }
    if (!props.user)
        return (
            <div className={props.mainClass}>
                <div className={styles.podiumItemBody}>
                    <div className={styles["force-center"]}>Vacant</div>
                </div>
                <div className={styles.podiumItemBadge}>{props.badgeText}</div>
            </div>
        );
    return (
        <div className={props.mainClass}>
            <div className={styles.podiumItemBody}>
                <div>
                    {props.user.cls}({props.user.clsnum})
                </div>
                <div className={styles["force-center"]}>
                    {toNameCase(props.user.ename)}
                </div>
                <div>{secondsToReadable(props.user.usage_time)}</div>
            </div>
            <div className={styles.podiumItemBadge}>{props.badgeText}</div>
        </div>
    );
}
