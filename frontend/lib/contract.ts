import { defineChain } from "viem";

export const sepolia = defineChain({
  id: 11155111,
  name: "Sepolia",
  nativeCurrency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com"] } },
  blockExplorers: { default: { name: "Etherscan", url: "https://sepolia.etherscan.io" } },
  testnet: true,
});

export const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}` | undefined;
export const isContractConfigured = Boolean(contractAddress && /^0x[a-fA-F0-9]{40}$/.test(contractAddress));

export const skillBountyAbi = [
  { type:"function", name:"bountyCount", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
  { type:"function", name:"bounties", stateMutability:"view", inputs:[{name:"",type:"uint256"}], outputs:[{name:"client",type:"address"},{name:"developer",type:"address"},{name:"reward",type:"uint256"},{name:"deadline",type:"uint256"},{name:"status",type:"uint8"},{name:"metadataUri",type:"string"},{name:"submissionUri",type:"string"}] },
  { type:"function", name:"withdrawable", stateMutability:"view", inputs:[{name:"",type:"address"}], outputs:[{type:"uint256"}] },
  { type:"function", name:"createBounty", stateMutability:"payable", inputs:[{name:"deadline",type:"uint256"},{name:"metadataUri",type:"string"}], outputs:[{type:"uint256"}] },
  { type:"function", name:"acceptBounty", stateMutability:"nonpayable", inputs:[{name:"id",type:"uint256"}], outputs:[] },
  { type:"function", name:"submitWork", stateMutability:"nonpayable", inputs:[{name:"id",type:"uint256"},{name:"submissionUri",type:"string"}], outputs:[] },
  { type:"function", name:"approveWork", stateMutability:"nonpayable", inputs:[{name:"id",type:"uint256"}], outputs:[] },
  { type:"function", name:"requestChanges", stateMutability:"nonpayable", inputs:[{name:"id",type:"uint256"},{name:"feedback",type:"string"}], outputs:[] },
  { type:"function", name:"reviewFeedback", stateMutability:"view", inputs:[{name:"id",type:"uint256"}], outputs:[{type:"string"}] },
  { type:"function", name:"cancelBounty", stateMutability:"nonpayable", inputs:[{name:"id",type:"uint256"}], outputs:[] },
  { type:"function", name:"refundExpired", stateMutability:"nonpayable", inputs:[{name:"id",type:"uint256"}], outputs:[] },
  { type:"function", name:"withdraw", stateMutability:"nonpayable", inputs:[], outputs:[] },
] as const;

export const statusNames = ["OPEN", "IN_PROGRESS", "SUBMITTED", "COMPLETED", "CANCELLED", "EXPIRED"] as const;
