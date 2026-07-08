import { ethers, fhevm } from "hardhat"
import { expect } from "chai"

describe("ProofDropRegistry", function () {
  let proofGate: any
  let registry: any
  let registryAddr: string
  let signers: any[]

  beforeEach(async function () {
    if (!fhevm.isMock) this.skip()

    signers = await ethers.getSigners()

    const ProofGateFactory = await ethers.getContractFactory("ProofGate")
    proofGate = await ProofGateFactory.deploy()
    await proofGate.waitForDeployment()
    const proofGateAddr = await proofGate.getAddress()

    const RegistryFactory = await ethers.getContractFactory("ProofDropRegistry")
    registry = await RegistryFactory.deploy(proofGateAddr)
    await registry.waitForDeployment()
    registryAddr = await registry.getAddress()
  })

  describe("registerDistribution", function () {
    it("registers a disperse distribution and emits event", async function () {
      const tx = await registry.registerDistribution(
        0, // DISPERSE
        "Q3 Payroll",
        ethers.ZeroAddress.replace("0x0000", "0x1234"),
        5
      )
      const receipt = await tx.wait()
      const parsed = receipt?.logs
        .map((log: any) => { try { return registry.interface.parseLog(log) } catch { return null } })
        .find((e: any) => e?.name === "DistributionCreated")

      expect(parsed).to.not.be.null
      expect(parsed.args.operator).to.equal(signers[0].address)
      expect(parsed.args.dtype).to.equal(0n)
      expect(parsed.args.name).to.equal("Q3 Payroll")
      expect(parsed.args.recipientCount).to.equal(5n)

      const id = parsed.args.id
      const dist = await registry.getDistribution(id)
      expect(dist.active).to.equal(true)
      expect(dist.name).to.equal("Q3 Payroll")
    })

    it("tracks multiple distributions per operator", async function () {
      const tokenAddr = ethers.ZeroAddress.replace("0x0000", "0x1234")

      await registry.registerDistribution(0, "Payroll 1", tokenAddr, 3)
      await registry.registerDistribution(1, "Airdrop 1", tokenAddr, 100)
      await registry.registerDistribution(2, "Team Vesting", tokenAddr, 10)

      const ids = await registry.getOperatorDistributions(signers[0].address)
      expect(ids.length).to.equal(3)

      const all = await registry.getAllDistributions()
      expect(all.length).to.equal(3)
    })
  })

  describe("confirmReceipt", function () {
    it("marks recipient as having received tokens", async function () {
      const tokenAddr = ethers.ZeroAddress.replace("0x0000", "0x1234")
      const tx = await registry.registerDistribution(0, "Payroll", tokenAddr, 5)
      const receipt = await tx.wait()
      const parsed = receipt?.logs
        .map((log: any) => { try { return registry.interface.parseLog(log) } catch { return null } })
        .find((e: any) => e?.name === "DistributionCreated")
      const distId = parsed.args.id

      await registry.connect(signers[1]).confirmReceipt(distId)
      const received = await registry.didReceive(signers[1].address, distId)
      expect(received).to.equal(true)
    })

    it("reverts for inactive distribution", async function () {
      const fakeId = ethers.zeroPadValue("0xDEAD", 32)
      await expect(
        registry.confirmReceipt(fakeId)
      ).to.be.revertedWith("ProofDropRegistry: not active")
    })
  })

  describe("getAllDistributions", function () {
    it("returns correct count", async function () {
      const tokenAddr = ethers.ZeroAddress.replace("0x0000", "0x1234")
      expect((await registry.getAllDistributions()).length).to.equal(0)
      await registry.registerDistribution(0, "A", tokenAddr, 1)
      expect((await registry.getAllDistributions()).length).to.equal(1)
      await registry.registerDistribution(1, "B", tokenAddr, 1)
      expect((await registry.getAllDistributions()).length).to.equal(2)
    })
  })
})
