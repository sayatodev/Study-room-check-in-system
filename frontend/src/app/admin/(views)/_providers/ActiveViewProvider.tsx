"use client";

import {
    type Dispatch,
    type PropsWithChildren,
    createContext,
    useContext,
    useState,
} from "react";

const ActiveViewCtx = createContext<{
    activeKey?: string;
    setActiveKey?: Dispatch<any>;
}>({});

export const useActiveView = (activeKey?: string) => {
    const { setActiveKey } = useContext(ActiveViewCtx) ?? {};
    if (setActiveKey) setActiveKey(activeKey);
};

export const useActiveViewContext = () => {
    return useContext(ActiveViewCtx);
};

export default function ActiveViewProvider({ children }: PropsWithChildren) {
    const [activeKey, setActiveKey] = useState("");
    return (
        <ActiveViewCtx.Provider value={{ activeKey, setActiveKey }}>
            {children}
        </ActiveViewCtx.Provider>
    );
}
