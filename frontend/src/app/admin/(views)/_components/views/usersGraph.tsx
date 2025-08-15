import React, { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

import { handleApiResponse } from "@/util/apiResponseHandler";
import { join, pad } from "@/util/stringUtils";

import styles from "./views.module.css";
import { useErrorHandler } from "@/shared/_components/ErrorBox";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

export const options = {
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
            text: "Study Room Users Count Over Previous 24 Hours",
            color: "white",
        },
    },
};

const HKT_TZ_OFFSET = +8;

export function Admin_UsersGraphView() {
    const { displayError } = useErrorHandler();

    const [data, setData] = useState({
        counts: [] as number[],
        times: [] as string[],
    });
    const [loaded, setLoaded] = useState(false);

    function fetchData() {
        fetch(`${process.env["API_URL"]}/admin/stats/usersChart`, {
            credentials: "include",
        })
            .then(handleApiResponse)
            .then(
                (
                    data: {
                        count: number;
                        hour: number;
                        minute: number;
                    }[]
                ) => {
                    setData({
                        counts: data.map((i) => i.count),
                        times: data.map(
                            (i) =>
                                `${pad(
                                    "00",
                                    (i.hour + HKT_TZ_OFFSET) % 24
                                )}:${pad("00", i.minute)}`
                        ),
                    });
                    setLoaded(true);
                }
            )
            .catch((err) => {
                displayError(err);
            });
    }

    useEffect(fetchData, []);

    const graphData = {
        labels: data.times,
        datasets: [
            {
                label: "Real-time Users",
                data: data.counts,
                borderColor: "rgb(255, 99, 132)",
                backgroundColor: "rgba(255, 99, 132, 0.5)",
            },
        ],
    };
    return (
        <div flex-0="true" className={join(styles.card, styles.chart)}>
            {loaded ? (
                <Line options={options} data={graphData} />
            ) : (
                "Loading chart data..."
            )}
        </div>
    );
}
