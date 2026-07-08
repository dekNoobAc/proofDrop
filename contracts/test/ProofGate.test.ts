import { expect } from "chai"
import { ethers } from "hardhat"
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers"

describe("ProofGate", function () {
  let proofGate: any
  let owner: HardhatEthersSigner
  let issuer: HardhatEthersSigner
  let holder: HardhatEthersSigner
  let other: HardhatEthersSigner

  const DIST_ID = ethers.ZeroHash
  const EXPIRY = 30n

  beforeEach(async function () {
    ;[owner, issuer, holder, other] = await ethers.getSigners()
    const Factory = await ethers.getContractFactory("ProofGate")
    proofGate = await Factory.deploy()
    await proofGate.waitForDeployment()
  })

  // ─── Issuer management ───────────────────────────────────────────────────

  describe("setIssuer", function () {
    it("owner can authorize a new issuer", async function () {
      await proofGate.setIssuer(issuer.address, true)
      expect(await proofGate.authorizedIssuers(issuer.address)).to.be.true
    })

    it("non-owner cannot set issuer", async function () {
      await expect(proofGate.connect(other).setIssuer(issuer.address, true))
        .to.be.revertedWithCustomError(proofGate, "OwnableUnauthorizedAccount")
    })

    it("reverts on zero address", async function () {
      await expect(proofGate.setIssuer(ethers.ZeroAddress, true))
        .to.be.revertedWith("ProofGate: zero address")
    })
  })

  // ─── Minimum proof ───────────────────────────────────────────────────────

  describe("issueMinimumProof", function () {
    it("owner issues a minimum proof", async function () {
      const tx = await proofGate.issueMinimumProof(holder.address, 1000n, DIST_ID, EXPIRY)
      const receipt = await tx.wait()
      const event = receipt.logs.find((l: any) => l.fragment?.name === "ProofIssued")
      expect(event).to.not.be.undefined

      const proofId = event.args[0]
      const [valid, proofType, h, threshold] = await proofGate.verifyProof.staticCall(proofId)
      expect(valid).to.be.true
      expect(proofType).to.equal(0) // MINIMUM
      expect(h).to.equal(holder.address)
      expect(threshold).to.equal(1000n)
    })

    it("authorized issuer can issue", async function () {
      await proofGate.setIssuer(issuer.address, true)
      await expect(proofGate.connect(issuer).issueMinimumProof(holder.address, 500n, DIST_ID, EXPIRY))
        .to.emit(proofGate, "ProofIssued")
    })

    it("unauthorized caller is rejected", async function () {
      await expect(proofGate.connect(other).issueMinimumProof(holder.address, 500n, DIST_ID, EXPIRY))
        .to.be.revertedWith("ProofGate: not authorized")
    })

    it("reverts on zero threshold", async function () {
      await expect(proofGate.issueMinimumProof(holder.address, 0n, DIST_ID, EXPIRY))
        .to.be.revertedWith("ProofGate: zero threshold")
    })
  })

  // ─── Range proof ─────────────────────────────────────────────────────────

  describe("issueRangeProof", function () {
    it("issues a range proof", async function () {
      const tx = await proofGate.issueRangeProof(holder.address, 1000n, 5000n, DIST_ID, EXPIRY)
      const receipt = await tx.wait()
      const event = receipt.logs.find((l: any) => l.fragment?.name === "ProofIssued")
      const proofId = event.args[0]

      const [valid, proofType, , , rangeMin, rangeMax] = await proofGate.verifyProof.staticCall(proofId)
      expect(valid).to.be.true
      expect(proofType).to.equal(1) // RANGE
      expect(rangeMin).to.equal(1000n)
      expect(rangeMax).to.equal(5000n)
    })

    it("reverts on invalid range (min >= max)", async function () {
      await expect(proofGate.issueRangeProof(holder.address, 5000n, 1000n, DIST_ID, EXPIRY))
        .to.be.revertedWith("ProofGate: invalid range")
    })
  })

  // ─── Source proof ─────────────────────────────────────────────────────────

  describe("issueSourceProof", function () {
    it("issues a source proof", async function () {
      const tx = await proofGate.issueSourceProof(holder.address, owner.address, DIST_ID, EXPIRY)
      const receipt = await tx.wait()
      const event = receipt.logs.find((l: any) => l.fragment?.name === "ProofIssued")
      const proofId = event.args[0]

      const [valid, proofType, , , , , source] = await proofGate.verifyProof.staticCall(proofId)
      expect(valid).to.be.true
      expect(proofType).to.equal(2) // SOURCE
      expect(source).to.equal(owner.address)
    })
  })

  // ─── Exact proof ─────────────────────────────────────────────────────────

  describe("issueExactProof", function () {
    it("issues an exact proof", async function () {
      const tx = await proofGate.issueExactProof(holder.address, other.address, DIST_ID, EXPIRY)
      const receipt = await tx.wait()
      const event = receipt.logs.find((l: any) => l.fragment?.name === "ProofIssued")
      expect(event).to.not.be.undefined
      expect(event.args[2]).to.equal(3) // EXACT
    })
  })

  // ─── verifyProof ─────────────────────────────────────────────────────────

  describe("verifyProof", function () {
    it("reverts for non-existent proof", async function () {
      await expect(proofGate.verifyProof(ethers.ZeroHash))
        .to.be.revertedWith("ProofGate: proof does not exist")
    })

    it("returns invalid after expiry (time travel)", async function () {
      const tx = await proofGate.issueMinimumProof(holder.address, 100n, DIST_ID, 1n) // 1 day
      const receipt = await tx.wait()
      const proofId = receipt.logs.find((l: any) => l.fragment?.name === "ProofIssued").args[0]

      // advance time past expiry
      await ethers.provider.send("evm_increaseTime", [2 * 24 * 60 * 60])
      await ethers.provider.send("evm_mine", [])

      const [valid] = await proofGate.verifyProof.staticCall(proofId)
      expect(valid).to.be.false
    })
  })

  // ─── revokeProof ─────────────────────────────────────────────────────────

  describe("revokeProof", function () {
    it("holder can revoke their own proof", async function () {
      const tx = await proofGate.issueMinimumProof(holder.address, 100n, DIST_ID, EXPIRY)
      const receipt = await tx.wait()
      const proofId = receipt.logs.find((l: any) => l.fragment?.name === "ProofIssued").args[0]

      await expect(proofGate.connect(holder).revokeProof(proofId))
        .to.emit(proofGate, "ProofRevoked").withArgs(proofId, holder.address)

      const [valid] = await proofGate.verifyProof.staticCall(proofId)
      expect(valid).to.be.false
    })

    it("non-holder cannot revoke", async function () {
      const tx = await proofGate.issueMinimumProof(holder.address, 100n, DIST_ID, EXPIRY)
      const receipt = await tx.wait()
      const proofId = receipt.logs.find((l: any) => l.fragment?.name === "ProofIssued").args[0]

      await expect(proofGate.connect(other).revokeProof(proofId))
        .to.be.revertedWith("ProofGate: not holder")
    })
  })

  // ─── getHolderProofs ─────────────────────────────────────────────────────

  describe("getHolderProofs", function () {
    it("tracks multiple proofs per holder", async function () {
      await proofGate.issueMinimumProof(holder.address, 100n, DIST_ID, EXPIRY)
      await proofGate.issueMinimumProof(holder.address, 200n, DIST_ID, EXPIRY)
      const proofIds = await proofGate.getHolderProofs(holder.address)
      expect(proofIds.length).to.equal(2)
    })
  })
})
