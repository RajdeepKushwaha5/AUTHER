const { ethers } = require("hardhat");

/**
 * Generate a new wallet for deployment
 * This will create a fresh wallet with private key and address
 * 
 * SECURITY WARNING:
 * - Never commit private keys to version control
 * - Store private keys securely (password manager, hardware wallet, etc.)
 * - For production, use a multisig or hardware wallet
 */
async function main() {
  console.log("🔐 Generating new Ethereum wallet...\n");

  // Generate a random wallet
  const wallet = ethers.Wallet.createRandom();

  console.log("✅ Wallet Generated Successfully!");
  console.log("================================");
  console.log("\n📍 Address:");
  console.log(wallet.address);
  console.log("\n🔑 Private Key:");
  console.log(wallet.privateKey);
  console.log("\n🌱 Mnemonic Phrase:");
  console.log(wallet.mnemonic?.phrase);
  console.log("\n================================");

  console.log("\n⚠️  IMPORTANT SECURITY NOTES:");
  console.log("1. Save your private key and mnemonic phrase in a secure location");
  console.log("2. NEVER share your private key with anyone");
  console.log("3. NEVER commit your private key to version control");
  console.log("4. Update .env file with your PRIVATE_KEY");
  console.log("5. Use TREASURY_ADDRESS = your wallet address (for receiving fees)");

  console.log("\n📋 Next Steps:");
  console.log("1. Copy the private key above");
  console.log("2. Update your .env file:");
  console.log(`   PRIVATE_KEY=${wallet.privateKey}`);
  console.log(`   TREASURY_ADDRESS=${wallet.address}`);
  console.log("\n3. Get test MATIC from faucet:");
  console.log("   🚰 https://faucet.polygon.technology/");
  console.log(`   📍 Send to: ${wallet.address}`);
  console.log("\n4. Verify you received MATIC:");
  console.log(`   🔍 https://mumbai.polygonscan.com/address/${wallet.address}`);
  console.log("\n5. Check balance:");
  console.log("   cd contracts && npx hardhat run scripts/check-balance.js --network mumbai");
  console.log("\n6. Deploy contracts:");
  console.log("   cd contracts && npx hardhat run scripts/deploy.ts --network mumbai");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
