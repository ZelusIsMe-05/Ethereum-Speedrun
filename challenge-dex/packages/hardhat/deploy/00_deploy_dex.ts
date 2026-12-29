import { parseEther } from "viem";
import { artifacts, deployScript } from "../rocketh/deploy.js";

/**
 * Deploys "Balloons" and "DEX".
 *
 * On localhost, the deployer account is the one that comes with Hardhat, which is already funded.
 *
 * When deploying to live networks (e.g `yarn deploy --network sepolia`), the deployer account
 * should have sufficient balance to pay for the gas fees for contract creation.
 *
 * You can generate a random account with `yarn generate` which will fill DEPLOYER_PRIVATE_KEY_ENCRYPTED
 * in the .env file (used in hardhat.config.ts).
 * Run `yarn account` to check the deployer balance on every network.
 */
export default deployScript(
  async ({ deploy, execute, namedAccounts, name }) => {
    const { deployer } = namedAccounts;

    const balloons = await deploy("Balloons", {
      account: deployer,
      artifact: artifacts.Balloons,
      args: [],
    });

    const dex = await deploy("DEX", {
      account: deployer,
      artifact: artifacts.DEX,
      args: [balloons.address],
    });

    // CHECKPOINT 2: Put your front-end (wallet) address here to get 10 balloons on deploy.
    // Leave "" to skip the transfer.
    const frontendAddress = "0x12029881742772872f4d0BB34d949E47561BBF0a";
    if (frontendAddress) {
      await execute(balloons, {
        functionName: "transfer",
        args: [frontendAddress as `0x${string}`, parseEther("10")],
        account: deployer,
      });
    }

    // CHECKPOINT 3: init DEX on deploy with equal amounts of ETH and BAL.
    // Locally we use 5 ETH; on a live testnet we use a small amount so the deployer needs less test ETH.
    const isLocal = name === "default" || name === "localhost";
    const initAmount = parseEther(isLocal ? "5" : "0.01");

    console.log("Approving DEX (" + dex.address + ") to take Balloons from main account...");
    await execute(balloons, { functionName: "approve", args: [dex.address, parseEther("100")], account: deployer });
    console.log("INIT exchange...");
    await execute(dex, { functionName: "init", args: [initAmount], value: initAmount, account: deployer });
  },
  // Tags are useful if you have multiple deploy files and only want to run one of them.
  // e.g. yarn deploy --tags DEX
  { tags: ["Balloons", "DEX"] },
);
