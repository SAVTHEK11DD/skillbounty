"use client";
import { useMemo, useState } from "react";
import { BountyCard } from "../../components/BountyCard";
import { categories, isOpenBounty } from "../../lib/data";
import { useLiveBounties } from "../../hooks/useLiveBounties";

export default function Explore() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("reward");
  const { bounties, isLoading, error, isLive } = useLiveBounties();
  const open = useMemo(() => bounties.filter(b => isOpenBounty(b)), [bounties]);
  const shown = useMemo(() => open.filter(b => (category === "All" || b.category === category) && `${b.title} ${b.description}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b) => sort === "reward" ? Number(b.reward)-Number(a.reward) : a.deadline.localeCompare(b.deadline)), [open,query,category,sort]);
  return <section style={{marginTop:38}}><p className="eyebrow">MARKETPLACE / {isLive ? "LIVE SEPOLIA CONTRACT" : "CONTRACT NOT CONFIGURED"}</p>
    <h1 className="display" style={{fontSize:48,margin:"4px 0 20px"}}>EXPLORE BOUNTIES</h1>
    <div className="panel filter-grid" style={{padding:16,display:"grid",gridTemplateColumns:"2fr 1fr 1fr",gap:12}}>
      <input className="input" placeholder="Search tasks" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select className="select" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select>
      <select className="select" value={sort} onChange={e=>setSort(e.target.value)}><option value="reward">Highest reward</option><option value="deadline">Nearest deadline</option></select>
    </div>
    {isLoading ? <p>Loading on-chain bounties…</p> : error ? <p role="alert">Unable to read the contract.</p> : <><p className="eyebrow">{open.length} OPEN BOUNTIES · {shown.length} SHOWN</p><div className="grid3">{shown.map(b=><BountyCard bounty={b} key={b.id}/>)}</div>{!shown.length && <div className="panel" style={{padding:30}}>{open.length ? "NO BOUNTIES MATCH THESE FILTERS." : "NO OPEN BOUNTIES YET."}</div>}</>}
  </section>;
}
