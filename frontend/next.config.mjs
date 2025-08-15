/** @type {import('next').NextConfig} */
const nextConfig = {
    env: {
        API_URL: process.env.API_URL,
        FRONTEND_URL: process.env.FRONTEND_URL,
    },
};

export default nextConfig;
