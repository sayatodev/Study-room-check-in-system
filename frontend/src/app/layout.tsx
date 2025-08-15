import type { Metadata } from "next";
import "./global.css";
import ErrorProvider from "@/shared/_components/ErrorBox";

export const metadata: Metadata = {
    title: "Study Room Check-in System",
    description: "Frontend, built with Next.js",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" data-bs-theme="dark">
            <body>
                <ErrorProvider>{children}</ErrorProvider>
            </body>
        </html>
    );
}
