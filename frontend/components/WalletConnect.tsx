"use client";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { sepolia } from "../lib/contract";

const shorten = (address:string) => `${address.slice(0,6)}…${address.slice(-4)}`;
type WalletConnectProps = { connectLabel?: string; className?: string };
export function WalletConnect({ connectLabel = "CONNECT WALLET", className = "" }: WalletConnectProps){const { address, isConnected, chainId }=useAccount();const {connect,connectors,isPending,error}=useConnect();const {disconnect}=useDisconnect();const {switchChain,isPending:isSwitching}=useSwitchChain();const connector=connectors[0];if(!isConnected)return <><button className={`button ${className}`} onClick={()=>connector&&connect({connector})} disabled={isPending||!connector}>{isPending?"CONNECTING…":connectLabel}</button>{error&&<span role="alert" style={{fontSize:10,display:"block",marginTop:6}}>{error.message}</span>}</>;if(chainId!==sepolia.id)return <button className={`button ${className}`} onClick={()=>switchChain({chainId:sepolia.id})} disabled={isSwitching}>{isSwitching?"SWITCHING…":"SWITCH TO SEPOLIA"}</button>;return <button className={`button ${className}`} onClick={()=>disconnect()} title="Disconnect wallet">{shorten(address!)}</button>}
