"use client";
import { useEffect, useState } from "react";
import { useAccount, useReadContract, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { WalletConnect } from "./WalletConnect";
import { contractAddress, isContractConfigured, sepolia, skillBountyAbi } from "../lib/contract";
import type { Bounty } from "../lib/data";

export function BountyActions({ bounty, onConfirmed }: { bounty: Bounty; onConfirmed: () => void }) {
  const { address, isConnected, chainId } = useAccount();
  const { switchChain, error: switchError } = useSwitchChain();
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash });
  const [submission, setSubmission] = useState("");
  const [feedback, setFeedback] = useState("");
  const { data: previousFeedback } = useReadContract({address:contractAddress,abi:skillBountyAbi,functionName:"reviewFeedback",args:[BigInt(bounty.demo ? "0" : bounty.id)],query:{enabled:!bounty.demo && bounty.status === "IN_PROGRESS" && isContractConfigured}});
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
    {bounty.status === "IN_PROGRESS" && !developer && <p>{client ? "Waiting for the developer to submit work for your review." : "Work is in progress."}</p>}
    {bounty.status === "SUBMITTED" && <section className="panel" style={{padding:14,boxShadow:"none"}}>
      <h2 className="display" style={{fontSize:24,margin:0}}>SUBMITTED WORK</h2>
      {bounty.submissionUri && /^https?:\/\//i.test(bounty.submissionUri)
        ? <p><a href={bounty.submissionUri} target="_blank" rel="noopener noreferrer" style={{textDecoration:"underline"}}>Open submitted work ↗</a></p>
        : <p style={{overflowWrap:"anywhere"}}>{bounty.submissionUri || "No submission link available."}</p>}
      {!client && <p role="status">Awaiting review by the original client wallet. The reward remains in escrow.</p>}
      {client && <p>Review the delivery before approving. Approval credits {bounty.reward} ETH to the developer for withdrawal.</p>}
    </section>}
    {bounty.status === "COMPLETED" && <p role="status">Client approved the work. The developer can withdraw the credited reward from their dashboard.</p>}
    {bounty.status === "OPEN" && !client && !expired && <button className="button" disabled={busy} onClick={()=>send("acceptBounty")}>ACCEPT BOUNTY</button>}
    {bounty.status === "OPEN" && client && <button className="button" disabled={busy} onClick={()=>send(expired ? "refundExpired" : "cancelBounty")}>{expired ? "REFUND EXPIRED BOUNTY" : "CANCEL BOUNTY"}</button>}
    {bounty.status === "IN_PROGRESS" && developer && <form style={{display:"grid",gap:8}} onSubmit={e=>{e.preventDefault(); if(submission.trim()) writeContract({address:contractAddress,abi:skillBountyAbi,functionName:"submitWork",args:[id,submission.trim()]});}}>
      {previousFeedback && <p>Client feedback: {previousFeedback}</p>}
      <label>WORK LINK OR URI<input className="input" required value={submission} onChange={e=>setSubmission(e.target.value)} placeholder="https://… or ipfs://…" /></label>
      <button className="button" disabled={busy || !submission.trim()}>SUBMIT WORK</button>
    </form>}
    {bounty.status === "SUBMITTED" && client && <><button className="button" disabled={busy} onClick={()=>send("approveWork")}>APPROVE & RELEASE REWARD</button>
      <form style={{display:"grid",gap:8}} onSubmit={e=>{e.preventDefault(); if(feedback.trim()) writeContract({address:contractAddress,abi:skillBountyAbi,functionName:"requestChanges",args:[id,feedback.trim()]});}}>
        <label>REVIEW FEEDBACK<textarea className="textarea" required value={feedback} onChange={e=>setFeedback(e.target.value)} placeholder="Explain what needs to change" /></label>
        <button className="button secondary" disabled={busy || !feedback.trim()}>REQUEST CHANGES</button>
      </form></>}
    {bounty.status === "OPEN" && expired && !client && <p>This bounty has expired.</p>}
    {isPending && <p role="status">Confirm the transaction in your wallet.</p>}
    {receipt.isLoading && <p role="status">Waiting for confirmation…</p>}
    {receipt.isSuccess && <p role="status">Transaction confirmed.</p>}
    {hash && <a href={`https://sepolia.etherscan.io/tx/${hash}`} target="_blank" rel="noreferrer" style={{textDecoration:"underline"}}>View transaction ↗</a>}
    {(error || receipt.error) && <p role="alert">{(error || receipt.error)?.message}</p>}
  </div>;
}
