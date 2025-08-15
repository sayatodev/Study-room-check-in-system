import { handleApiResponse } from "@/util/apiResponseHandler";
import { useEffect, useState } from "react";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from "chart.js";
import { Doughnut, Line } from "react-chartjs-2";

import styles from "./views.module.css";
import { formatDate, join } from "@/util/stringUtils";
import { useErrorHandler } from "@/shared/_components/ErrorBox";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

interface IAnalyticsData {
    day_users: number;
    week_users: number;
    month_users: number;
    day_distrib: string[][];
    week_distrib: string[][];
    month_distrib: string[][];
    average_usage_data: (number | null)[];
    three_month_users: (number | null)[];
}

export function Admin_AnalyticsView(props: {}) {
    const { displayError } = useErrorHandler();

    const [data, setData] = useState<IAnalyticsData | null>(null);

    function fetchData() {
        fetch(`${process.env["API_URL"]}/admin/stats/analytics`, {
            credentials: "include",
        })
            .then(handleApiResponse)
            .then((data: IAnalyticsData[]) => {
                setData(data[0]);
            })
            .catch((err) => {
                displayError(err);
            });
    }

    useEffect(fetchData, []);

    return (
        <>
            <div className={styles.card}>
                <div className={styles.heading}>Usage Stats</div>
                <div className={styles.body}>
                    Daily entry: {data?.day_users ?? "..."}
                    <br />
                    Weekly entry: {data?.week_users ?? "..."}
                    <br />
                    Monthly entry: {data?.month_users ?? "..."}
                </div>
            </div>
            <div flex-0="true" className={join(styles.card, styles.chart)}>
                <div className={styles.heading}>90-Day Usage</div>
                <div className={styles.body}>
                    <ThreeMonthChart data={data} />
                </div>
            </div>
            <div flex-0="true" className={join(styles.card, styles.chart)}>
                <div className={styles.heading}>Users distribution</div>
                <div className={styles.supplementary}>
                    (Outermost to innermost: Daily, Weekly, Monthly)
                </div>
                <div className={styles.body}>
                    <DistributionChart data={data} />
                </div>
            </div>
        </>
    );
}

function ThreeMonthChart(props: { data: IAnalyticsData | null }) {
    const { data } = props;
    if (!data) return <>Loading chart data...</>;

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: "top" as const,
                labels: {
                    color: "white",
                },
            },
            title: {
                display: true,
                text: "90-day Usage",
                color: "white",
            },
        },
        scales: {
            A: {
                type: "linear",
                position: "left",
            },
            B: {
                type: "linear",
                position: "right",
            },
        },
    };
    const labels = [];
    for (let i = 2; i >= 0; i--) {
        const toDate = new Date();
        toDate.setDate(new Date().getDate() - 30 * i);
        const fromDate = new Date();
        fromDate.setDate(new Date().getDate() - 30 * i - 30);

        const fromDateString = formatDate(fromDate, "dd MMM");
        const toDateString = formatDate(toDate, "dd MMM");

        labels.push(`${fromDateString} - ${toDateString}`);
    }
    const graphData = {
        datasets: [
            {
                label: "Average usage per distinct user (minute/month)",
                data: data?.average_usage_data.map((sec) =>
                    sec === null ? 0 : sec / 60
                ),
                yAxisID: "A",
                borderColor: "#a9cca8",
            },
            {
                label: "Total distinct users",
                data: data?.three_month_users.map((i) => (i === null ? 0 : i)),
                yAxisID: "B",
                borderColor: "#a7d6ff",
            },
        ],
        labels: labels,
    };
    return <Line options={options as any} data={graphData} />;
}

function DistributionChart(props: { data: IAnalyticsData | null }) {
    const { data } = props;
    if (!data) return <>Loading chart data...</>;

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: "top" as const,
                labels: {
                    color: "white",
                },
            },
        },
    };

    const backgroundColor = [
        "#9ac0e6",
        "#8bc1f7",
        "#519de9",
        "#0066cc",
        "#004b95",
        "#002f5d",
    ];

    const graphData = {
        datasets: [
            {
                label: "Daily number of entries",
                data: handleDistributionData(data?.day_distrib),
                backgroundColor: backgroundColor,
            },
            {
                label: "Weekly number of entries",
                data: handleDistributionData(data?.week_distrib),
                backgroundColor: backgroundColor,
            },
            {
                label: "Monthly Number of entries",
                data: handleDistributionData(data?.month_distrib),
                backgroundColor: backgroundColor,
            },
        ],
        labels: ["S1", "S2", "S3", "S4", "S5", "S6"],
    };
    console.log(graphData, data);
    return <Doughnut options={options} data={graphData} />;
}

function handleDistributionData(_data?: string[][]) {
    if (!_data) return [];
    const data = _data.map((i) => [Number(i[0]), Number(i[1])]);
    const dataMap = {
        S1: data?.find((i) => i[0] === 1)?.[1] ?? 0,
        S2: data?.find((i) => i[0] === 2)?.[1] ?? 0,
        S3: data?.find((i) => i[0] === 3)?.[1] ?? 0,
        S4: data?.find((i) => i[0] === 4)?.[1] ?? 0,
        S5: data?.find((i) => i[0] === 5)?.[1] ?? 0,
        S6: data?.find((i) => i[0] === 6)?.[1] ?? 0,
    };
    return Object.values(dataMap).map((s) => Number(s));
}
