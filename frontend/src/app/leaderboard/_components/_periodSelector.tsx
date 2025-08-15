"use client";

import { join } from "@/util/stringUtils";
import { LeaderboardPeriod } from "../page";

import styles from "../page.module.css";

interface IPeriodSelectorProps {
    callback: (selected: LeaderboardPeriod) => void;
    selected: string;
}
export default function PeriodSelector({
    callback,
    selected,
}: IPeriodSelectorProps) {
    return (
        <div className={styles.selectorContainer}>
            <SelectorItem _key="FULL" selected={selected} callback={callback}>
                Overall
            </SelectorItem>
            <SelectorItem _key="WEEK" selected={selected} callback={callback}>
                7 Days
            </SelectorItem>
            <SelectorItem _key="MONTH" selected={selected} callback={callback}>
                30 Days
            </SelectorItem>
            <SelectorItem
                _key="SCH_YEAR"
                selected={selected}
                callback={callback}
            >
                School Year
            </SelectorItem>
        </div>
    );
}

function SelectorItem(props: {
    _key: LeaderboardPeriod;
    selected: string;
    children: React.ReactNode;
    callback: (selected: LeaderboardPeriod) => void;
}) {
    const { _key, selected, children, callback } = props;
    const cssClasses = join(
        styles.selectorItem,
        selected === _key ? styles.selectedItem : ""
    );

    return (
        <div className={cssClasses} onClick={() => callback(_key)}>
            {children}
        </div>
    );
}
