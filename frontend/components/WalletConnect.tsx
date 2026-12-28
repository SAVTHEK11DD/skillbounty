"use client";
import { useAccount, useConnect, useDisconnect, useSwitchChain } from "wagmi";
import { BaseError, UserRejectedRequestError } from "viem";
import { sepolia } from "../lib/contract";

const shorten = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`;
type WalletConnectProps = { connectLabel?: string; className?: string };

function wasRejected(error: Error | null): boolean {
  if (!error) return false;
  const cause = error instanceof BaseError ? error.walk(e => e instanceof UserRejectedRequestError || ("code" in e && e.code === 4001)) : error;
  return cause instanceof UserRejectedRequestError || (typeof cause === "object" && cause !== null && "code" in cause && cause.code === 4001);
}

export function WalletConnect({ connectLabel = "CONNECT WALLET", className = "" }: WalletConnectProps) {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const connector = connectors[0];
  if (!isConnected) return <><button className={`button ${className}`} onClick={()=>connector && connect({connector})} disabled={isPending || !connector}>{isPending ? "CONNECTING…" : connectLabel}</button>
    {error && !wasRejected(error) && <span role="alert" style={{fontSize:10,display:"block",marginTop:6}}>Unable to connect wallet. Check your wallet extension and try again.</span>}
  </>;
  if (chainId !== sepolia.id) return <button className={`button ${className}`} onClick={()=>switchChain({chainId:sepolia.id})} disabled={isSwitching}>{isSwitching ? "SWITCHING…" : "SWITCH TO SEPOLIA"}</button>;
  return <button className={`button ${className}`} onClick={()=>disconnect()} title="Disconnect wallet">{shorten(address!)}</button>;
}
