import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const diceGame = env.get("DiceGame");
    const diceGameAddress = diceGame.address;

    const riggedRoll = await env.deploy("RiggedRoll", {
      account: env.namedAccounts.deployer,
      artifact: artifacts.RiggedRoll,
      args: [diceGameAddress],
    });

    // Put the wallet address you use in the frontend here so it becomes the owner
    // and can call withdraw() from the UI. Leave "" to keep the deployer as owner.
    const FRONTEND_ADDRESS = "0x12029881742772872f4d0BB34d949E47561BBF0a";

    if (FRONTEND_ADDRESS) {
      try {
        await env.execute(riggedRoll, {
          functionName: "transferOwnership",
          args: [FRONTEND_ADDRESS as `0x${string}`],
          account: env.namedAccounts.deployer,
        });
      } catch (err) {
        console.log(err);
      }
    }
  },
  { tags: ["RiggedRoll"] },
);
