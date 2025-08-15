"use client";

import { useEffect, useState } from "react";
import { toNameCase, secondsToRelative, join } from "@/util/stringUtils";
import Clock from "./_components/_clock";
import Message, { IMessageProps } from "./_components/_message";
import useEventListener from "@use-it/event-listener";
import { handleApiResponse } from "@/util/apiResponseHandler";
import { FaSignInAlt, FaSignOutAlt } from "react-icons/fa";

import styles from "./page.module.css";
import flow from "@/shared/styles/flow.module.css";
import { useErrorHandler } from "@/shared/_components/ErrorBox";

const NUMBERS = "0123456789".split("");
interface User {
    pyccode: string;
    studentInfo: {
        cls: string;
        clsnum: number;
        ename: string;
    };
    rfids: string[];
}

export default function Reader() {
    const [users, setUsers] = useState<User[] | null>(null);
    const [input, setInput] = useState("");
    const [message, showMessage] = useState<IMessageProps>({
        message: "",
        level: "info",
    });
    const [isAuthorized, setIsAuthorized] = useState(false);

    // Listener for card reader input
    useEventListener<"keydown">("keydown", (event) => {
        if (NUMBERS.includes(event.key)) {
            const old = input;
            setInput(old + event.key);
            console.log(old + event.key);
        }
        if (event.key === "Enter") {
            showMessage({
                message: "Please wait...",
                level: "info",
            });
            if (isAuthorized) {
                apiToggleStatus(input);
            } else {
                apiAuthorize(input);
            }
            setInput("");
        }
    });

    const isValidRfid = (rfid: string) => /^\d{10}$/.test(rfid);

    // Try to authorize the device with given rfid
    function apiAuthorize(rfid: string) {
        if (testAuthorize()) {
            setIsAuthorized(true);
            return;
        }

        if (!isValidRfid(rfid)) {
            setInput("");

            // Forcing delay to make sure the state is first changed to "Please wait"
            // or else a re-render may not be triggerred
            setTimeout(() => {
                showMessage({
                    message: "Invalid ID",
                    level: "error",
                });
            }, 0);
            return;
        }
        fetch(`${process.env["API_URL"]}/authorize`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                rfid: rfid,
            }),
            credentials: "include",
        }).then((response) => {
            if (response.ok) {
                setIsAuthorized(true);
            } else {
                showMessage({
                    message: "Unauthorized",
                    level: "error",
                });
            }
        });
    }

    // Test if the session is already
    function testAuthorize() {
        const cookieExist = document.cookie.match(
            /^(.*;)?\s*connect\.sid\s*=\s*[^;]+(.*)?$/
        ); // test if connect.sid cookie exist

        return cookieExist ? true : false;
        // If the session is no longer valid, it will be detected later and ask for authorization again
        // Thus validity of cookie not handled here
    }

    function apiToggleStatus(rfid: string) {
        if (!isValidRfid(rfid)) {
            setInput("");

            // Forcing delay to make sure the state is first changed to "Please wait"
            // or else a re-render may not be triggerred
            setTimeout(() => {
                showMessage({
                    message: "Invalid student card ID",
                    level: "error",
                });
            }, 0);
            return;
        }
        fetch(`${process.env["API_URL"]}/rfids/${rfid}`, {
            credentials: "include",
        })
            .then(handleApiResponse)
            .then((data) => {
                const operation = data.status === "ACTIVE" ? "OUT" : "IN";
                return operation;
            })
            .then((operation) => apiPostRecord(rfid, operation))
            .then(handleApiResponse)
            .then(({ user, card, info }) => {
                const isSignIn = card.status === "ACTIVE";

                // covert timestamp into readable text
                const timestamp = new Date(info.timestamp);
                const timestring = timestamp.toLocaleString("en-US");

                const messageComponent = isSignIn ? (
                    <>
                        <div className={styles.iconTextWrapper}>
                            <FaSignInAlt />
                            <span>
                                Welcome back, {user.cls} {user.ename}
                            </span>
                        </div>
                        <p className={styles.messageSupplement}>
                            Check in time: {timestring}
                            <br />
                            (Last checked out {secondsToRelative(info.duration)}
                            )
                        </p>
                    </>
                ) : (
                    <>
                        <div className={styles.iconTextWrapper}>
                            <FaSignOutAlt />
                            <span>
                                Goodbye, {user.cls} {user.ename}
                            </span>
                        </div>
                        <p className={styles.messageSupplement}>
                            Check out time: {timestring}
                            <br />
                            (Checked in {secondsToRelative(info.duration)})
                        </p>
                    </>
                );

                showMessage({
                    message: messageComponent,
                    level: isSignIn ? "success" : "warn",
                });
                fetchUsers();
            })
            .catch((err) => {
                if (err?.code && err.code === "E_DEVICE_NOT_AUTHORIZED") {
                    setTimeout(() => {
                        setIsAuthorized(false);
                    }, 3000);
                }
                showMessage({
                    message: err?.message ?? "An unknown error occurred.",
                    level: "error",
                });
                console.log(err);
            });
    }

    function apiPostRecord(rfid: string, operation: "IN" | "OUT") {
        return fetch(`${process.env["API_URL"]}/rfids/${rfid}/records`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                operation,
            }),
            credentials: "include",
        });
    }

    // Initialization
    useEffect(() => {
        // for dev debugging only
        // window.apiTap = apiToggleStatus;
        if (isAuthorized) {
            setTimeout(() => {
                showMessage({
                    message:
                        "Please check-in/out by tapping your student ID card",
                    level: "info",
                    willDisappear: false,
                });
            }, 0);
            fetchUsers();
        } else {
            setTimeout(() => {
                showMessage({
                    message:
                        "Please enable this device by tapping teacher ID card once",
                    level: "warn",
                    willDisappear: false,
                });
            }, 0);
        }
    }, [isAuthorized]);

    function fetchUsers() {
        fetch(`${process.env["API_URL"]}/users/@current`, {
            credentials: "include",
        })
            .then(handleApiResponse)
            .then((data: User[]) => {
                setUsers(data);
            })
            .catch((err) => {
                if (err?.code && err.code === "E_DEVICE_NOT_AUTHORIZED") {
                    return setIsAuthorized(false);
                }
            });
    }

    // Sort users for rendering
    const studentCompareFn = (s1: User, s2: User) => {
        if (s1.studentInfo.cls < s2.studentInfo.cls) return -1;
        if (s1.studentInfo.cls > s2.studentInfo.cls) return 1;
        return s1.studentInfo.clsnum - s2.studentInfo.clsnum;
    };
    const sortedUsers = users?.sort(studentCompareFn) ?? [];

    // Vars for rendering
    const loaded = users !== null;
    const userCount = !loaded ? "..." : users.length;
    const userNameEls = !loaded
        ? "Loading..."
        : sortedUsers.map((u, i) => (
              <NameSegment
                  key={`name-segment_${u.pyccode}_${i}`}
                  user={u}
                  separator={i === 0 ? undefined : ", "}
              />
          ));

    return (
        <>
            <div className={flow.normal}>
                <div className={join(flow.container, styles.titleContainer)}>
                    <h1 className={styles.title}>
                        SPYC Study Room Check-In System
                    </h1>
                </div>
                <div className={join(flow.container, styles.mainContainer)}>
                    <div className={styles.readerMain}>
                        <Message
                            message={message.message}
                            level={message.level}
                            willDisappear={message.willDisappear}
                        />
                        <p className={styles.supplementary}>
                            <Clock />
                            {isAuthorized ? (
                                <>
                                    <br />
                                    Current users ({userCount}):&nbsp;
                                    {userNameEls}
                                </>
                            ) : null}
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

function NameSegment({ user, separator }: { user: User; separator?: string }) {
    return (
        <>
            {separator ?? null}
            <span>
                {user.studentInfo.cls}({user.studentInfo.clsnum})&nbsp;
                {toNameCase(user.studentInfo.ename)}
            </span>
        </>
    );
}
