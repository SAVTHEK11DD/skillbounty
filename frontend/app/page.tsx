"use client";
import Link from "next/link";
import { demos } from "../lib/data";
import { BountyCard } from "../components/BountyCard";
import { EscrowProcess } from "../components/EscrowProcess";
import { StatsBar } from "../components/StatsBar";
import { useLiveBounties } from "../hooks/useLiveBounties";

export default function Home() {
  const { bounties, isLoading, error, isLive } = useLiveBounties();
  const open = bounties.filter(b => b.status === "OPEN").slice(0, 3);
  const showExamples = !isLoading && (!isLive || !!error || open.length === 0);
  const visible = showExamples ? demos : open;
  return <>
    <div className="grid2" style={{marginTop:42,alignItems:"center"}}>
      <section><h1 className="display hero-title" style={{fontSize:58,lineHeight:.98,margin:"0 0 20px",maxWidth:520}}>TURN YOUR SKILLS INTO CRYPTO REWARDS.</h1>
      <p style={{fontWeight:600,lineHeight:1.5,maxWidth:470}}>Find meaningful tasks. Lock rewards in ETH. Get paid when the work is approved.</p>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:20}}><Link className="button" href="/explore">EXPLORE BOUNTIES →</Link><Link className="button secondary" href="/create">POST A BOUNTY</Link></div></section>
      <EscrowProcess/>
    </div>
    <section style={{marginTop:40}}><div style={{display:"flex",alignItems:"baseline",gap:18}}><h2 className="display" style={{fontSize:30,margin:0}}>OPEN BOUNTIES</h2><Link href="/explore" className="eyebrow">VIEW ALL →</Link></div>
      <p style={{fontSize:11}}>{isLoading ? "LOADING ON-CHAIN BOUNTIES…" : showExamples ? "DEMONSTRATION LISTINGS · LIVE BOUNTIES APPEAR AFTER POSTING" : "LIVE SEPOLIA CONTRACT DATA"}</p>
      {error && <p role="alert">Unable to read the Sepolia contract. Showing examples.</p>}
      {!isLoading && <div className="grid3">{visible.map(b=><BountyCard key={b.id} bounty={b}/>)}</div>}
    </section><StatsBar/>
  </>;
}
