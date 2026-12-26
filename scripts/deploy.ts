import { ethers } from "hardhat";
async function main() {
  const contract = await ethers.deployContract("SkillBounty");
  await contract.waitForDeployment();
  console.log(`SkillBounty deployed: ${await contract.getAddress()}`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
