import Link from "next/link";
import { WalletConnect } from "./WalletConnect";

export function Navbar() {
  const links = <><Link href="/explore">EXPLORE BOUNTIES</Link><Link href="/how-it-works">HOW IT WORKS</Link><Link href="/dashboard">MY DASHBOARD</Link></>;
  return <nav className="nav panel" style={{boxShadow:"none",padding:"10px 12px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:16}}>
    <Link className="display nav-logo" style={{fontSize:24}} href="/">SKILLBOUNTY <span style={{fontWeight:400}}>|</span></Link>
    <div className="desktop-nav" style={{display:"flex",gap:28,fontSize:11,fontWeight:700}}>{links}</div>
    <div className="nav-wallet"><WalletConnect/></div>
    <details className="mobile-nav"><summary>MENU</summary><div>{links}</div></details>
  </nav>;
}
