# SkillBounty

SkillBounty is a native-ETH bounty marketplace: clients lock ETH, developers submit work, clients approve it, and developers withdraw their credited reward. The app uses a deliberate withdrawal-credit pattern, rather than transferring ETH as part of approval.

## Stack

- Next.js 15 / React 19 / TypeScript / Tailwind CSS 3
- Solidity 0.8.24 / Hardhat 2 / Ethers v6
- Wagmi 2 / Viem 2 (dependencies ready for the browser wallet layer)

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env`. Keep `NEXT_PUBLIC_CONTRACT_ADDRESS` empty until deployment.
3. `npm run compile && npm test`
4. `npm run dev`, then visit http://localhost:3000.

## Deploy to Sepolia

Set `SEPOLIA_RPC_URL` and `DEPLOYER_PRIVATE_KEY` only in your private `.env`, then run `npm run deploy:sepolia`. Copy the printed address into `NEXT_PUBLIC_CONTRACT_ADDRESS` and restart Next.js. Do not commit credentials.

### Seed real demo bounties

After deployment, set the same address as `SKILLBOUNTY_CONTRACT_ADDRESS` and run `npm run seed:sepolia`. This posts three real, native-ETH-escrowed Sepolia bounties. The funded deployer wallet pays the listed rewards, so only run it with test ETH you intend to lock.

The interface labels sample bounties as demonstration data until a contract address and event-reader integration are available. Dashboard and activity deliberately show no invented account balance, transactions, or market totals.

### Lifecycle and deadline rule

`OPEN → IN_PROGRESS → SUBMITTED → COMPLETED`; an open bounty can be `CANCELLED` by its client before acceptance or `EXPIRED` and refunded after its deadline. Once accepted, the client’s explicit approval is required for payment—this MVP has no arbitration.
