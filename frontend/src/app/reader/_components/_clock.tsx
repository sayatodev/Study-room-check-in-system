"use client";

import { useEffect, useState } from "react";

export default function Clock() {
    const [timestring, setTimestring] = useState("");
    useEffect(() => {
        // schedule time updates
        const updateTime = () => {
            const jsDate = new Date();
            setTimestring(jsDate.toLocaleString("en-US"));
        };

        updateTime();
        setInterval(updateTime, 1000);
    }, []);

    return <>System Time: {timestring}</>;
}
