"use client";

import { createPublicClient, formatEther, http } from "viem";
import { useCallback, useEffect, useState } from "react";
import { contractAddress, isContractConfigured, sepolia, skillBountyAbi, statusNames } from "../lib/contract";
import type { Bounty } from "../lib/data";
import { isVisibleBounty } from "../lib/listingVisibility";

type Metadata = { title?: string; description?: string; category?: string };
const publicClient = createPublicClient({ chain: sepolia, transport: http() });

function metadataFromUri(uri: string): Metadata {
  if (!uri.startsWith("data:application/json,")) return {};
  try {
    const value: unknown = JSON.parse(decodeURIComponent(uri.slice("data:application/json,".length)));
    if (typeof value !== "object" || value === null) return {};
    const record = value as Record<string, unknown>;
    return {
      title: typeof record.title === "string" ? record.title : undefined,
      description: typeof record.description === "string" ? record.description : undefined,
      category: typeof record.category === "string" ? record.category : undefined,
    };
  } catch { return {}; }
}

const short = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`;

export function useLiveBounties() {
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [isLoading, setIsLoading] = useState(isContractConfigured);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!isContractConfigured) return;
    const timer = window.setInterval(() => setRevision(n => n + 1), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isContractConfigured || !contractAddress) { setIsLoading(false); return; }
    let active = true;
    async function load() {
      try {
        setIsLoading(true); setError(null);
        const count = await publicClient.readContract({ address: contractAddress, abi: skillBountyAbi, functionName: "bountyCount" });
        const rows = await Promise.all(Array.from({ length: Number(count) }, (_, id) => publicClient.readContract({ address: contractAddress, abi: skillBountyAbi, functionName: "bounties", args: [BigInt(id)] })));
        if (!active) return;
        setBounties(rows.map((row, id) => {
          const [client, developer, reward, deadline, status, metadataUri, submissionUri] = row;
          const metadata = metadataFromUri(metadataUri);
          return { id: String(id), title: metadata.title || `On-chain bounty #${id + 1}`, description: metadata.description || "Public metadata is stored with this escrowed bounty.", category: metadata.category || "Other", reward: formatEther(reward), deadline: new Date(Number(deadline) * 1000).toISOString().slice(0, 10), deadlineTimestamp: Number(deadline), client: short(client), clientAddress: client, developerAddress: developer, submissionUri, developer: developer === "0x0000000000000000000000000000000000000000" ? undefined : short(developer), status: statusNames[Number(status)] };
        }).filter(bounty => isVisibleBounty(bounty.id)));
      } catch (caught) { if (active) setError(caught instanceof Error ? caught.message : "Unable to load contract bounties."); }
      finally { if (active) setIsLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [revision]);
  const refresh = useCallback(() => setRevision(n => n + 1), []);
  return { bounties, isLoading, error, isLive: isContractConfigured, refresh };
}
