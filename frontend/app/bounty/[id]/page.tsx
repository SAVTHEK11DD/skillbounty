"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { BountyActions } from "../../../components/BountyActions";
import { useLiveBounties } from "../../../hooks/useLiveBounties";
import { demos } from "../../../lib/data";

export default function BountyDetails() {
  const { id } = useParams<{ id: string }>();
  const { bounties, isLoading, error, refresh } = useLiveBounties();
  const bounty = demos.find(b => b.id === id) || bounties.find(b => b.id === id);
  if (!bounty && isLoading) return <p>Loading bounty…</p>;
  if (!bounty) return <section><h1 className="display">BOUNTY NOT FOUND</h1>{error && <p role="alert">Unable to read the contract.</p>}<Link className="button" href="/explore">RETURN TO MARKETPLACE</Link></section>;
  return <section style={{marginTop:38}}><p className="eyebrow">BOUNTY / {bounty.id}</p><div className="grid2">
    <article><h1 className="display" style={{fontSize:48}}>{bounty.title}</h1><span className="badge">{bounty.category}</span><p>{bounty.description}</p></article>
    <aside className="panel" style={{padding:18,height:"max-content"}}><div className="display" style={{fontSize:38}}>{bounty.reward} ETH</div>
      <p><b>DEADLINE</b><br/>{bounty.deadline}</p><p><b>CLIENT</b><br/>{bounty.client}</p><p><b>DEVELOPER</b><br/>{bounty.developer || "Not assigned"}</p><p><b>STATUS</b><br/>{bounty.status}</p>
      <BountyActions bounty={bounty} onConfirmed={refresh}/>
      {bounty.demo && <Link className="button" href="/create">POST A REAL BOUNTY →</Link>}
    </aside></div></section>;
}
