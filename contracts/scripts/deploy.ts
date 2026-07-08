import { ethers, network } from "hardhat"

async function main() {
  const [deployer] = await ethers.getSigners()

  console.log("Deploying ProofDrop contracts...")
  console.log("Deployer:", deployer.address)
  console.log("Network:", network.name)
  console.log("Balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH")

  // ─── 1. Deploy ConfidentialToken ───────────────────────────────────────────
  console.log("\n[1/3] Deploying ConfidentialToken (PDT)...")
  const TokenFactory = await ethers.getContractFactory("ConfidentialToken")
  const token = await TokenFactory.deploy(deployer.address)
  await token.waitForDeployment()
  const tokenAddress = await token.getAddress()
  console.log("✓ ConfidentialToken deployed:", tokenAddress)

  // ─── 2. Deploy ProofGate ───────────────────────────────────────────────────
  // No gateway address needed — decryption is verified via KMS signatures
  // (FHE.checkSignatures) using Zama coprocessor addresses from ZamaEthereumConfig
  console.log("\n[2/3] Deploying ProofGate...")
  const ProofGateFactory = await ethers.getContractFactory("ProofGate")
  const proofGate = await ProofGateFactory.deploy()
  await proofGate.waitForDeployment()
  const proofGateAddress = await proofGate.getAddress()
  console.log("✓ ProofGate deployed:", proofGateAddress)

  // ─── 3. Deploy ProofDropRegistry ──────────────────────────────────────────
  console.log("\n[3/3] Deploying ProofDropRegistry...")
  const RegistryFactory = await ethers.getContractFactory("ProofDropRegistry")
  const registry = await RegistryFactory.deploy(proofGateAddress)
  await registry.waitForDeployment()
  const registryAddress = await registry.getAddress()
  console.log("✓ ProofDropRegistry deployed:", registryAddress)

  // ─── Summary ──────────────────────────────────────────────────────────────
  console.log("\n" + "=".repeat(60))
  console.log("DEPLOYMENT COMPLETE")
  console.log("=".repeat(60))
  console.log("\nAdd these to packages/frontend/.env.local:\n")
  console.log(`NEXT_PUBLIC_CONFIDENTIAL_TOKEN_ADDRESS=${tokenAddress}`)
  console.log(`NEXT_PUBLIC_PROOF_GATE_ADDRESS=${proofGateAddress}`)
  console.log(`NEXT_PUBLIC_PROOF_DROP_REGISTRY_ADDRESS=${registryAddress}`)
  console.log("\nTokenOps SDK contracts (pre-deployed, do NOT redeploy):")
  console.log("NEXT_PUBLIC_DISPERSE_ADDRESS=0x710dD9885Cc9986EfD234E7719483147a6d8DBb4")
  console.log("NEXT_PUBLIC_AIRDROP_FACTORY=0xbE6A3B78B36684fFee48De77d47Bc3393F5Acd4c")
  console.log("NEXT_PUBLIC_VESTING_FACTORY=0xA87701CE9A52D43681600583a99c85b50DbE3150")

  if (network.name === "sepolia") {
    console.log("\nVerify on Etherscan:")
    console.log(`npx hardhat verify --network sepolia ${tokenAddress} "${deployer.address}"`)
    console.log(`npx hardhat verify --network sepolia ${proofGateAddress}`)
    console.log(`npx hardhat verify --network sepolia ${registryAddress} "${proofGateAddress}"`)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
