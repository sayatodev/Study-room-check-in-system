"use client";

import { createContext, useContext, useEffect, useState } from "react";
import styles from "./index.module.css";

export const ErrorDialogContext = createContext({
    displayError: (errMsg: string) => {},
});

export default function ErrorProvider(props: { children: React.ReactNode }) {
    const { children } = props;

    const [effectiveMessages, setEffectiveMessages] = useState(
        [] as { id: number; message: string }[]
    );

    const initValues = {
        displayError: (errMsg: string) => {
            const lastId = Number(
                effectiveMessages.toSorted((a, b) => b.id - a.id)?.[0]?.id ?? 0
            );
            const thisId = lastId + 1;
            setEffectiveMessages((effectiveMessages) => [
                ...effectiveMessages,
                {   
                    id: thisId,
                    message: errMsg,
                },
            ]);

            setTimeout(() => {
                const filtered = effectiveMessages.filter(
                    (i) => i.id !== thisId
                );
                setEffectiveMessages(filtered);
            }, 4000);
        },
    };

    return (
        <ErrorDialogContext.Provider value={initValues}>
            {effectiveMessages.length ? (
                <div className={styles.errorBox_flow}>
                    {effectiveMessages.map((i) => (
                        <ErrorBox key={`ERRBOX-${i}`} message={i.message} />
                    ))}
                </div>
            ) : null}
            {children}
        </ErrorDialogContext.Provider>
    );
}

function ErrorBox(props: { message: string }) {
    const { message } = props;

    return <div className={styles.errorBox}>{message}</div>;
}

export function useErrorHandler() {
    return useContext(ErrorDialogContext);
}
