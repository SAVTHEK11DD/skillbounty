"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createConfig, http, WagmiProvider } from "wagmi";
import { injected } from "wagmi/connectors";
import { sepolia } from "../lib/contract";

const config = createConfig({ chains: [sepolia], connectors: [injected()], transports: { [sepolia.id]: http(sepolia.rpcUrls.default.http[0]) }, ssr: true });
const queryClient = new QueryClient();
export function Web3Provider({ children }: { children: React.ReactNode }) { return <WagmiProvider config={config}><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></WagmiProvider>; }
