import { ethers } from "hardhat";

const DAY = 24 * 60 * 60;
const demos = [
  { title: "Build a portfolio website", description: "Create a responsive portfolio with project pages and a contact route.", category: "Development", requirements: "Submit a public deployment URL and source repository.", reward: "0.01", days: 14 },
  { title: "Design a research poster", description: "Turn supplied research notes into an accessible A1 academic poster.", category: "Design", requirements: "Submit print-ready PDF and editable source files.", reward: "0.005", days: 10 },
  { title: "Review a Solidity contract", description: "Review an escrow contract and document security findings.", category: "Blockchain", requirements: "Submit a structured findings report with remediation guidance.", reward: "0.015", days: 21 },
];

async function main() {
  const address = process.env.SKILLBOUNTY_CONTRACT_ADDRESS || process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!address || !ethers.isAddress(address)) throw new Error("Set SKILLBOUNTY_CONTRACT_ADDRESS in .env before seeding.");
  const bounty = await ethers.getContractAt("SkillBounty", address);
  const now = Math.floor(Date.now() / 1000);
  for (const demo of demos) {
    const metadata = `data:application/json,${encodeURIComponent(JSON.stringify({ title: demo.title, description: demo.description, category: demo.category, requirements: demo.requirements }))}`;
    const transaction = await bounty.createBounty(now + demo.days * DAY, metadata, { value: ethers.parseEther(demo.reward) });
    console.log(`Posting ${demo.title}: ${transaction.hash}`);
    await transaction.wait();
  }
  console.log("Three real Sepolia demo bounties have been escrowed.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
