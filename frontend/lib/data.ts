export type Bounty={id:string;title:string;description:string;category:string;reward:string;deadline:string;client:string;developer?:string;clientAddress?:string;developerAddress?:string;deadlineTimestamp?:number;submissionUri?:string;status:"OPEN"|"IN_PROGRESS"|"SUBMITTED"|"COMPLETED"|"CANCELLED"|"EXPIRED";demo?:boolean};
export const demos:Bounty[]=[
{id:"demo-1",title:"Build a portfolio website",description:"Create a crisp personal portfolio with responsive pages and a contact route.",category:"Development",reward:"0.08",deadline:"2027-01-30",client:"0x4F…9a2",status:"OPEN",demo:true},
{id:"demo-2",title:"Design a research poster",description:"Turn our research notes into an accessible A1 poster and source files.",category:"Design",reward:"0.025",deadline:"2027-01-28",client:"0xB1…7c9",status:"OPEN",demo:true},
{id:"demo-3",title:"Review a Solidity contract",description:"Review an escrow contract and report vulnerabilities with recommended fixes.",category:"Blockchain",reward:"0.12",deadline:"2027-01-31",client:"0xD3…f6e",status:"OPEN",demo:true}
];
export const categories=["All","Development","Design","Blockchain","Writing","Research","Other"];
export const short=(s?:string)=>s?`${s.slice(0,6)}…${s.slice(-4)}`:"—";
