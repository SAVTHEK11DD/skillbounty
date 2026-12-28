"use client";
import { formatEther } from "viem";
import { useAccount, useReadContract, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { WalletConnect } from "../../components/WalletConnect";
import { BountyCard } from "../../components/BountyCard";
import { useLiveBounties } from "../../hooks/useLiveBounties";
import { contractAddress, isContractConfigured, sepolia, skillBountyAbi } from "../../lib/contract";

export default function Dashboard() {
  const { address, isConnected, chainId } = useAccount();
  const { bounties, isLoading, error, refresh } = useLiveBounties();
  const { data: credit, refetch } = useReadContract({ address:contractAddress, abi:skillBountyAbi, chainId:sepolia.id, functionName:"withdrawable", args:address ? [address] : undefined, query:{enabled:Boolean(address && isContractConfigured)} });
  const { writeContract, data:hash, error:writeError, isPending } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({hash, chainId:sepolia.id});
  const posted = bounties.filter(b => !!address && b.clientAddress?.toLowerCase() === address.toLowerCase());
  const accepted = bounties.filter(b => !!address && b.developerAddress?.toLowerCase() === address.toLowerCase());
  const pending = posted.filter(b => b.status === "SUBMITTED");
  return <section style={{marginTop:38}}><p className="eyebrow">WALLET-SPECIFIC OVERVIEW</p><h1 className="display" style={{fontSize:48,margin:"4px 0 20px"}}>MY DASHBOARD</h1>
    {!isConnected || chainId !== sepolia.id ? <div className="panel" style={{padding:30,textAlign:"center"}}><h2 className="display">{isConnected ? "SWITCH TO SEPOLIA" : "CONNECT YOUR WALLET"}</h2><WalletConnect/></div> : <>
      <div className="grid3">{[[posted.length,"BOUNTIES CREATED"],[accepted.length,"BOUNTIES ACCEPTED"],[accepted.filter(b=>b.status === "COMPLETED").length,"COMPLETED TASKS"]].map(([count,label])=><div className="panel" key={label} style={{padding:14}}><div className="display" style={{fontSize:32}}>{isLoading ? "—" : count}</div><span className="eyebrow">{label}</span></div>)}</div>
      <div className="panel" style={{padding:16,marginTop:20}}><span className="eyebrow">ETH AVAILABLE TO WITHDRAW</span><div className="display" style={{fontSize:28}}>{credit !== undefined ? formatEther(credit) : "—"} ETH</div>
        <button className="button" disabled={!credit || isPending || receipt.isLoading} onClick={()=>contractAddress && writeContract({address:contractAddress,abi:skillBountyAbi,functionName:"withdraw"})}>WITHDRAW ETH</button>
        {receipt.isSuccess && <p>Withdrawal confirmed. <button onClick={()=>refetch()}>Refresh balance</button></p>}{writeError && <p role="alert">{writeError.message}</p>}
      </div>
      {isLoading && <p>Loading bounties…</p>}{error && <p role="alert">Unable to load bounties. <button onClick={refresh}>Retry</button></p>}
      {[["PENDING CLIENT REVIEW",pending],["MY POSTED BOUNTIES",posted],["MY ACCEPTED BOUNTIES",accepted]].map(([label,items])=> <section key={String(label)} style={{marginTop:32}}><h2 className="display" style={{fontSize:28}}>{label}</h2>
        {Array.isArray(items) && items.length ? <div className="grid3">{items.map(b=><BountyCard key={b.id} bounty={b}/>)}</div> : !isLoading && <p className="panel" style={{padding:14}}>No bounties in this section yet.</p>}
      </section>)}
    </>}
  </section>;
}
