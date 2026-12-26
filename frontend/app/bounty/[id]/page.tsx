"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAccount, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { WalletConnect } from "../../../components/WalletConnect";
import { useLiveBounties } from "../../../hooks/useLiveBounties";
import { demos } from "../../../lib/data";
import { contractAddress, sepolia, skillBountyAbi } from "../../../lib/contract";

export default function BountyDetails() {
  const { id } = useParams<{ id: string }>();
  const { bounties, isLoading, error: loadError } = useLiveBounties();
  const { isConnected, chainId } = useAccount();
  const { switchChain } = useSwitchChain();
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  const b = demos.find(x => x.id === id) || bounties.find(x => x.id === id);
  if (!b && isLoading) return <p>Loading bounty…</p>;
  if (!b) return <section><h1 className="display">BOUNTY NOT FOUND</h1>{loadError && <p role="alert">Unable to read the contract.</p>}<Link href="/explore" className="button">RETURN TO MARKETPLACE</Link></section>;
  return <section style={{marginTop:38}}><p className="eyebrow">BOUNTY / {b.id}</p><div className="grid2">
    <article><h1 className="display" style={{fontSize:48}}>{b.title}</h1><span className="badge">{b.category}</span><p>{b.description}</p></article>
    <aside className="panel" style={{padding:18,height:"max-content"}}><div className="display" style={{fontSize:38}}>{b.reward} ETH</div>
      <p><b>DEADLINE</b><br/>{b.deadline}</p><p><b>CLIENT</b><br/>{b.client}</p><p><b>DEVELOPER</b><br/>{b.developer || "Not assigned"}</p><p><b>STATUS</b><br/>{b.status}</p>
      {b.demo ? <><p className="eyebrow">DEMONSTRATION LISTING · NO ETH ESCROWED</p><Link className="button" href="/create">POST A REAL BOUNTY →</Link></> : !isConnected ? <WalletConnect connectLabel="CONNECT WALLET TO ACCEPT"/> : chainId !== sepolia.id ? <button className="button" onClick={()=>switchChain({chainId:sepolia.id})}>SWITCH TO SEPOLIA</button> : b.status === "OPEN" && <button className="button" disabled={isPending || confirming} onClick={()=>contractAddress && writeContract({address:contractAddress,abi:skillBountyAbi,functionName:"acceptBounty",args:[BigInt(id)]})}>{isPending ? "CONFIRM IN WALLET…" : confirming ? "CONFIRMING…" : "ACCEPT BOUNTY"}</button>}
      {isSuccess && <p>Acceptance confirmed.</p>}{error && <p role="alert">{error.message}</p>}
    </aside></div></section>;
}
