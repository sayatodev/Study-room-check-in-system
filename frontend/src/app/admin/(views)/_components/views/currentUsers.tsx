import { handleApiResponse } from "@/util/apiResponseHandler";
import { join, toNameCase } from "@/util/stringUtils";
import { useEffect, useState } from "react";

import styles from "./views.module.css";
import { useErrorHandler } from "@/shared/_components/ErrorBox";

interface User {
    pyccode: string;
    studentInfo: {
        cls: string;
        clsnum: number;
        ename: string;
    };
    rfids: string[];
}

export function Admin_CurrentUsersView(props: {}) {
    const { displayError } = useErrorHandler();
    const [users, setUsers] = useState<User[] | null>(null);
    const [expanded, setExpanded] = useState(false);

    function fetchUsers() {
        fetch(`${process.env["API_URL"]}/users/@current`, {
            credentials: "include",
        })
            .then(handleApiResponse)
            .then((data: User[]) => {
                setUsers(data);
            })
            .catch((err) => {
                displayError(err);
            });
    }

    useEffect(fetchUsers, []);

    // Sort users for rendering
    const studentCompareFn = (s1: User, s2: User) => {
        if (s1.studentInfo.cls < s2.studentInfo.cls) return -1;
        if (s1.studentInfo.cls > s2.studentInfo.cls) return 1;
        return s1.studentInfo.clsnum - s2.studentInfo.clsnum;
    };
    let sortedUsers = users?.sort(studentCompareFn) ?? [];
    if (!expanded) sortedUsers = sortedUsers.slice(0, 15);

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

    if (users && Array.isArray(userNameEls) && sortedUsers.length) {
        const isExpanded = expanded && users.length === sortedUsers.length;
        const callback = isExpanded
            ? () => setExpanded(false)
            : () => setExpanded(true);

        userNameEls.push(
            <TextButton callback={callback}>
                {isExpanded
                    ? "Collapse"
                    : `+ ${users.length - sortedUsers.length} other`}
            </TextButton>
        );
    }

    return (
        <div className={styles.card}>
            <div className={styles.heading}>Current users ({userCount})</div>
            <div className={styles.body}>{userNameEls}</div>
        </div>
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

function TextButton(props: {
    callback: () => void;
    children: React.ReactNode;
}) {
    return (
        <>
            &nbsp;
            <span
                onClick={props.callback}
                className={join(styles.supplementary, styles.textButton)}
            >
                {props.children}
            </span>
        </>
    );
}
