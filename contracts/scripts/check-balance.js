const { ethers } = require("hardhat");

/**
 * Check wallet balance before deployment
 * Verifies you have enough MATIC for gas fees
 */
async function main() {
  const [deployer] = await ethers.getSigners();
  const balance = await deployer.provider.getBalance(deployer.address);
  const balanceInMatic = ethers.formatEther(balance);

  console.log("\n💰 Wallet Balance Check");
  console.log("======================");
  console.log("Wallet Address:", deployer.address);
  console.log("Balance:", balanceInMatic, "MATIC");
  console.log("Network:", (await ethers.provider.getNetwork()).name);
  console.log("Chain ID:", (await ethers.provider.getNetwork()).chainId.toString());

  // Check if sufficient balance (need ~0.1 MATIC for deployment)
  const minimumBalance = ethers.parseEther("0.05");

  if (balance >= minimumBalance) {
    console.log("\n✅ Sufficient balance for deployment!");
    console.log("You can proceed with: npx hardhat run scripts/deploy.ts --network mumbai");
  } else {
    console.log("\n⚠️  Insufficient balance for deployment!");
    console.log("You need at least 0.05 MATIC to deploy contracts.");
    console.log("\n📍 Get test MATIC from faucet:");
    console.log("🚰 https://faucet.polygon.technology/");
    console.log(`📍 Send to: ${deployer.address}`);
    console.log("\nWait 1-2 minutes, then run this script again.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
