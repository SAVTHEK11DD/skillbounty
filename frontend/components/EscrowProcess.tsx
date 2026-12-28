import { Fragment } from "react";

const stages = [
  ["01", "CLIENT FUNDS BOUNTY"],
  ["02", "DEVELOPER DELIVERS"],
  ["03", "SMART CONTRACT RELEASES ETH"],
] as const;

export function EscrowProcess(){return <section className="panel" style={{padding:20}}><h2 className="display" style={{fontSize:26,margin:"0 0 30px"}}>ESCROW, NOT PROMISES.</h2><div className="escrow-stages" style={{display:"grid",gridTemplateColumns:"1fr auto 1fr auto 1fr",alignItems:"center",gap:10}}>{stages.map(([number,label],index)=><Fragment key={number}><div><b className="display" style={{fontSize:20}}>{number}</b><div className="eyebrow" style={{fontSize:10,marginTop:10}}>{label}</div></div>{index<stages.length-1&&<span className="display stage-arrow" aria-hidden="true" style={{fontSize:27}}>→</span>}</Fragment>)}</div></section>}
