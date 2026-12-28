"use client";
import { useEffect, useState } from "react";
import { useAccount, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { WalletConnect } from "./WalletConnect";
import { contractAddress, isContractConfigured, sepolia, skillBountyAbi } from "../lib/contract";
import type { Bounty } from "../lib/data";

export function BountyActions({ bounty, onConfirmed }: { bounty: Bounty; onConfirmed: () => void }) {
  const { address, isConnected, chainId } = useAccount();
  const { switchChain, error: switchError } = useSwitchChain();
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash });
  const [submission, setSubmission] = useState("");
  useEffect(() => { if (receipt.isSuccess) onConfirmed(); }, [receipt.isSuccess, onConfirmed]);
  if (bounty.demo || !isContractConfigured || !contractAddress) return <p>Demonstration listing. Post a real bounty to use escrow.</p>;
  if (!isConnected) return <WalletConnect connectLabel="CONNECT WALLET TO CONTINUE" />;
  if (chainId !== sepolia.id) return <><button className="button" onClick={()=>switchChain({chainId:sepolia.id})}>SWITCH TO SEPOLIA</button>{switchError && <p role="alert">{switchError.message}</p>}</>;
  const client = address?.toLowerCase() === bounty.clientAddress?.toLowerCase();
  const developer = address?.toLowerCase() === bounty.developerAddress?.toLowerCase();
  const expired = !!bounty.deadlineTimestamp && Date.now() / 1000 > bounty.deadlineTimestamp;
  const busy = isPending || receipt.isLoading;
  const id = BigInt(bounty.id);
  const send = (functionName: "acceptBounty" | "cancelBounty" | "approveWork" | "refundExpired") => {
    writeContract({ address: contractAddress, abi: skillBountyAbi, functionName, args: [id] });
  };
  return <div style={{display:"grid",gap:10}}>
    {bounty.status === "OPEN" && !client && !expired && <button className="button" disabled={busy} onClick={()=>send("acceptBounty")}>ACCEPT BOUNTY</button>}
    {bounty.status === "OPEN" && client && <button className="button" disabled={busy} onClick={()=>send(expired ? "refundExpired" : "cancelBounty")}>{expired ? "REFUND EXPIRED BOUNTY" : "CANCEL BOUNTY"}</button>}
    {bounty.status === "IN_PROGRESS" && developer && <form style={{display:"grid",gap:8}} onSubmit={e=>{e.preventDefault(); if(submission.trim()) writeContract({address:contractAddress,abi:skillBountyAbi,functionName:"submitWork",args:[id,submission.trim()]});}}>
      <label>WORK LINK OR URI<input className="input" required value={submission} onChange={e=>setSubmission(e.target.value)} placeholder="https://… or ipfs://…" /></label>
      <button className="button" disabled={busy || !submission.trim()}>SUBMIT WORK</button>
    </form>}
    {bounty.status === "SUBMITTED" && client && <><p>Submission: {bounty.submissionUri}</p><button className="button" disabled={busy} onClick={()=>send("approveWork")}>APPROVE WORK</button></>}
    {bounty.status === "OPEN" && expired && !client && <p>This bounty has expired.</p>}
    {isPending && <p role="status">Confirm the transaction in your wallet.</p>}
    {receipt.isLoading && <p role="status">Waiting for confirmation…</p>}
    {receipt.isSuccess && <p role="status">Transaction confirmed.</p>}
    {hash && <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank" rel="noreferrer" style={{textDecoration:"underline"}}>View transaction ↗</a>}
    {(error || receipt.error) && <p role="alert">{(error || receipt.error)?.message}</p>}
  </div>;
}
