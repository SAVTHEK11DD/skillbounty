export type Bounty={id:string;title:string;description:string;category:string;reward:string;deadline:string;client:string;developer?:string;clientAddress?:string;developerAddress?:string;deadlineTimestamp?:number;submissionUri?:string;status:"OPEN"|"IN_PROGRESS"|"SUBMITTED"|"COMPLETED"|"CANCELLED"|"EXPIRED";demo?:boolean};
export const categories=["All","Development","Design","Blockchain","Writing","Research","Other"];
export function isOpenBounty(bounty: Bounty, now = Date.now() / 1000) {
  return bounty.status === "OPEN" && (bounty.deadlineTimestamp === undefined || bounty.deadlineTimestamp >= now);
}
export const short=(s?:string)=>s?`${s.slice(0,6)}…${s.slice(-4)}`:"—";
