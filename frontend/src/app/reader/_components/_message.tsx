"use client";

import { useEffect, useState } from "react";
import styles from "../page.module.css";
import { join } from "@/util/stringUtils";

type MessageLevel = "info" | "warn" | "error" | "success";

export interface IMessageProps {
    message: string | React.ReactNode;
    level: MessageLevel;
    willDisappear?: boolean;
}
export default function Message({
    message,
    level,
    willDisappear = true,
}: IMessageProps) {
    const [visible, setVisible] = useState(false);
    const [fallbackMessage, setFallbackMessage] = useState<{
        message: string | React.ReactNode;
        level: MessageLevel;
    }>({ message: "", level: "info" });

    useEffect(() => {
        if (!willDisappear) {
            setFallbackMessage({
                message: message,
                level: level,
            });
            return;
        }

        if (!message) {
            setVisible(false);
            return;
        }

        setVisible(true);
        const timer = setTimeout(() => {
            setVisible(false);
        }, 5000);

        return () => clearTimeout(timer);
        // clear timeout required for useeffect.
    }, [message, willDisappear, level]);

    return (
        <div
            className={join(
                styles.message,
                visible
                    ? styles[`message__${level}`]
                    : styles[`message__${fallbackMessage.level}`]
            )}
        >
            {visible ? message : fallbackMessage.message}
        </div>
    );
}
