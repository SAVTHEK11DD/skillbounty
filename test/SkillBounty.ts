import { expect } from "chai";
import { ethers } from "hardhat";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("SkillBounty", function () {
  async function deploy(){const [client,dev,other]=await ethers.getSigners();const c=await ethers.deployContract("SkillBounty");return {c,client,dev,other};}
  async function create(c:any,client:any,value=ethers.parseEther("1")){const d=(await time.latest())+3600;await c.connect(client).createBounty(d,"ipfs://task",{value});return d;}
  it("creates a funded bounty",async()=>{const {c,client}=await deploy();await create(c,client);const b=await c.bounties(0);expect(b.client).eq(client.address);expect(b.reward).eq(ethers.parseEther("1"));expect(await c.totalEscrowed()).eq(ethers.parseEther("1"));});
  it("rejects zero value and invalid deadlines",async()=>{const {c,client}=await deploy();await expect(c.connect(client).createBounty((await time.latest())+1,"x")).revertedWith("Reward required");await expect(c.connect(client).createBounty(await time.latest(),"x",{value:1})).revertedWith("Deadline must be future");});
  it("prevents self and duplicate acceptance",async()=>{const {c,client,dev}=await deploy();await create(c,client);await expect(c.connect(client).acceptBounty(0)).revertedWith("Client cannot accept");await c.connect(dev).acceptBounty(0);await expect(c.connect(client).acceptBounty(0)).revertedWith("Bounty unavailable");});
  it("submits and approves only for authorized parties",async()=>{const {c,client,dev,other}=await deploy();await create(c,client);await c.connect(dev).acceptBounty(0);await expect(c.connect(other).submitWork(0,"ipfs://work")).revertedWith("Developer only");await c.connect(dev).submitWork(0,"ipfs://work");await expect(c.connect(other).approveWork(0)).revertedWith("Client only");await c.connect(client).approveWork(0);expect(await c.withdrawable(dev.address)).eq(ethers.parseEther("1"));expect(await c.totalEscrowed()).eq(0);});
  it("withdraws a credit only once",async()=>{const {c,client,dev}=await deploy();await create(c,client);await c.connect(dev).acceptBounty(0);await c.connect(dev).submitWork(0,"work");await c.connect(client).approveWork(0);await expect(c.connect(dev).withdraw()).changeEtherBalance(dev,ethers.parseEther("1"));await expect(c.connect(dev).withdraw()).revertedWith("Nothing to withdraw");});
  it("allows client cancellation before acceptance",async()=>{const {c,client}=await deploy();await create(c,client);await c.connect(client).cancelBounty(0);expect(await c.withdrawable(client.address)).eq(ethers.parseEther("1"));});
  it("refunds an expired open bounty once",async()=>{const {c,client}=await deploy();const d=await create(c,client);await time.increaseTo(d+1);await c.connect(client).refundExpired(0);expect(await c.withdrawable(client.address)).eq(ethers.parseEther("1"));await expect(c.connect(client).refundExpired(0)).revertedWith("Only open bounties");});
});
