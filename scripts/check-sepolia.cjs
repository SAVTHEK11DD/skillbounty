require('dotenv').config({ quiet: true });
const { createPublicClient, http, parseAbi } = require('viem');
const { sepolia } = require('viem/chains');

async function main() {
  const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!/^0x[0-9a-fA-F]{40}$/.test(address || '')) throw new Error('Missing or invalid contract address');
  if (!process.env.SEPOLIA_RPC_URL) throw new Error('Missing Sepolia RPC URL');
  const client = createPublicClient({ chain: sepolia, transport: http(process.env.SEPOLIA_RPC_URL, { timeout: 12000, retryCount: 0 }) });
  if (await client.getChainId() !== sepolia.id) throw new Error('RPC is not Sepolia');
  const code = await client.getBytecode({ address });
  if (!code || code === '0x') throw new Error('No deployed code at configured address');
  const count = await client.readContract({ address, abi: parseAbi(['function bountyCount() view returns (uint256)']), functionName: 'bountyCount' });
  console.log(`Sepolia contract responds. Bounty count: ${count}`);
}
main().catch(error => { console.error(error.shortMessage || 'Verification failed. Check RPC and contract configuration.'); process.exitCode = 1; });
