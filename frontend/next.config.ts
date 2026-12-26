import type { NextConfig } from "next";
import { config } from "dotenv";
import { resolve } from "node:path";
config({ path: resolve(__dirname, "../.env") });
const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_CONTRACT_ADDRESS: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "",
    NEXT_PUBLIC_SEPOLIA_RPC_URL: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || "",
  },
};
export default nextConfig;
