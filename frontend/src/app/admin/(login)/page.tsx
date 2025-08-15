"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import styles from "./page.module.css";
import { useRouter } from "next/navigation";
import { useErrorHandler } from "@/shared/_components/ErrorBox";

export default function AdminLoginPage() {
    const { displayError } = useErrorHandler();
    
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const router = useRouter();

    const usernameOnChange = (e: ChangeEvent<HTMLInputElement>) => {
        setUsername(e.target.value);
    };
    const passwordOnChange = (e: ChangeEvent<HTMLInputElement>) => {
        setPassword(e.target.value);
    };

    const onSubmit = (e: FormEvent) => {
        setUsername("");
        setPassword("");
        e.preventDefault();
        fetch(`${process.env["API_URL"]}/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                username,
                password,
            }),
            credentials: "include",
        }).then((response) => {
            (document.getElementById("username") as HTMLInputElement).value =
                "";
            (document.getElementById("password") as HTMLInputElement).value =
                "";
            if (response.ok) {
                router.push("/admin/dashboard");
            } else {
                displayError("Invalid username or password.")
            }
        });
    };

    return (
        <div className={styles.main}>
            <div className={styles.container}>
                <div className={styles.header}>
                    Study Room Check-in System Admin Console
                </div>
                <div className={styles.heading}>Login page</div>
                <form onSubmit={onSubmit}>
                    <div className={styles.inputLabel}>Username</div>
                    <input
                        className={styles.input}
                        id="username"
                        type="text"
                        onChange={usernameOnChange}
                        onSubmit={onSubmit}
                    />
                    <div className={styles.inputLabel}>Password</div>
                    <input
                        className={styles.input}
                        id="password"
                        type="password"
                        onChange={passwordOnChange}
                        onSubmit={onSubmit}
                    />
                    <input
                        className={styles.submitBtn}
                        type="submit"
                        value="Log In"
                    />
                </form>
            </div>
        </div>
    );
}
