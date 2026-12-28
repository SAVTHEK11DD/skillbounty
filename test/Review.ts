import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("Bounty review", function () {
  it("keeps funds locked through revisions until the client approves", async function () {
    const [client, developer, other] = await ethers.getSigners();
    const contract = await ethers.deployContract("SkillBounty");
    const reward = ethers.parseEther("1");
    await contract.connect(client).createBounty((await time.latest()) + 3600, "task", { value: reward });
    await contract.connect(developer).acceptBounty(0);
    await contract.connect(developer).submitWork(0, "first");
    await expect(contract.connect(other).requestChanges(0, "fix layout")).revertedWith("Client only");
    await expect(contract.connect(client).requestChanges(0, "")).revertedWith("Feedback required");
    await expect(contract.connect(client).requestChanges(0, "fix layout")).to.emit(contract, "ChangesRequested").withArgs(0, client.address, "fix layout");
    expect(await contract.reviewFeedback(0)).eq("fix layout");
    expect((await contract.bounties(0)).status).eq(1);
    expect(await contract.totalEscrowed()).eq(reward);
    expect(await contract.withdrawable(developer.address)).eq(0);
    await expect(contract.connect(client).approveWork(0)).revertedWith("Work not submitted");
    await contract.connect(developer).submitWork(0, "revised");
    await contract.connect(client).approveWork(0);
    expect(await contract.withdrawable(developer.address)).eq(reward);
  });
});
