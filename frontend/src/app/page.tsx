import { redirect } from "next/navigation";
import styles from "./page.module.css";

export default function Home() {
    redirect("/leaderboard");
    // temporary redirect as home page not implemented yet
}
