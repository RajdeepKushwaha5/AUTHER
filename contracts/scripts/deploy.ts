import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Treasury address (can be multisig in production)
  const treasury = process.env.TREASURY_ADDRESS || deployer.address;

  // Deploy AuthToken
  console.log("\nDeploying AuthToken...");
  const AuthToken = await ethers.getContractFactory("AuthToken");
  const authToken = await AuthToken.deploy(treasury);
  await authToken.waitForDeployment();
  const authTokenAddress = await authToken.getAddress();
  console.log("AuthToken deployed to:", authTokenAddress);

  // Deploy RewardDistribution
  console.log("\nDeploying RewardDistribution...");
  const RewardDistribution = await ethers.getContractFactory("RewardDistribution");
  const rewardDistribution = await RewardDistribution.deploy(authTokenAddress);
  await rewardDistribution.waitForDeployment();
  const rewardDistributionAddress = await rewardDistribution.getAddress();
  console.log("RewardDistribution deployed to:", rewardDistributionAddress);

  // Set reward distributor in token contract
  console.log("\nSetting reward distributor...");
  await authToken.setRewardDistributor(rewardDistributionAddress);
  console.log("Reward distributor set!");

  // Deploy StoryNFT
  console.log("\nDeploying StoryNFT...");
  const StoryNFT = await ethers.getContractFactory("StoryNFT");
  const storyNFT = await StoryNFT.deploy();
  await storyNFT.waitForDeployment();
  const storyNFTAddress = await storyNFT.getAddress();
  console.log("StoryNFT deployed to:", storyNFTAddress);

  // Deploy Marketplace
  console.log("\nDeploying Marketplace...");
  const Marketplace = await ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy(
    storyNFTAddress,
    authTokenAddress,
    treasury // Fee recipient
  );
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log("Marketplace deployed to:", marketplaceAddress);

  // Deploy AuthDAO
  console.log("\nDeploying AuthDAO...");
  const AuthDAO = await ethers.getContractFactory("AuthDAO");
  const authDAO = await AuthDAO.deploy(authTokenAddress);
  await authDAO.waitForDeployment();
  const authDAOAddress = await authDAO.getAddress();
  console.log("AuthDAO deployed to:", authDAOAddress);

  // Save deployment addresses
  const deploymentInfo = {
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    treasury: treasury,
    contracts: {
      AuthToken: authTokenAddress,
      RewardDistribution: rewardDistributionAddress,
      StoryNFT: storyNFTAddress,
      Marketplace: marketplaceAddress,
      AuthDAO: authDAOAddress,
    },
    timestamp: new Date().toISOString(),
  };

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }

  const fileName = `deployment-${deploymentInfo.chainId}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentsDir, fileName),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Also save ABIs to shared folder
  const abisDir = path.join(__dirname, "../../shared/abis");
  if (!fs.existsSync(abisDir)) {
    fs.mkdirSync(abisDir, { recursive: true });
  }

  const contracts = ["AuthToken", "RewardDistribution", "StoryNFT", "Marketplace", "AuthDAO"];
  for (const contractName of contracts) {
    const artifact = await ethers.getContractFactory(contractName);
    fs.writeFileSync(
      path.join(abisDir, `${contractName}.json`),
      JSON.stringify(artifact.interface.formatJson(), null, 2)
    );
  }

  console.log("\n✅ Deployment complete!");
  console.log("Deployment info saved to:", path.join(deploymentsDir, fileName));
  console.log("ABIs saved to:", abisDir);
  console.log("\nContract Addresses:");
  console.log("-------------------");
  console.log("AuthToken:", authTokenAddress);
  console.log("RewardDistribution:", rewardDistributionAddress);
  console.log("StoryNFT:", storyNFTAddress);
  console.log("Marketplace:", marketplaceAddress);
  console.log("AuthDAO:", authDAOAddress);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
