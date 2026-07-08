// ─── Deployed addresses ───────────────────────────────────────────────────────

/** ProofDrop custom contracts — fill in after deployment */
export const PROOF_GATE_ADDRESS =
  (process.env.NEXT_PUBLIC_PROOF_GATE_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000"

export const PROOF_DROP_REGISTRY_ADDRESS =
  (process.env.NEXT_PUBLIC_PROOF_DROP_REGISTRY_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000"

export const CONFIDENTIAL_TOKEN_ADDRESS =
  (process.env.NEXT_PUBLIC_CONFIDENTIAL_TOKEN_ADDRESS as `0x${string}`) || "0x0000000000000000000000000000000000000000"

/** TokenOps SDK contracts — pre-deployed, do NOT change */
export const DISPERSE_ADDRESS =
  (process.env.NEXT_PUBLIC_DISPERSE_ADDRESS as `0x${string}`) || "0x710dD9885Cc9986EfD234E7719483147a6d8DBb4"

export const AIRDROP_FACTORY =
  (process.env.NEXT_PUBLIC_AIRDROP_FACTORY as `0x${string}`) || "0xbE6A3B78B36684fFee48De77d47Bc3393F5Acd4c"

export const VESTING_FACTORY =
  (process.env.NEXT_PUBLIC_VESTING_FACTORY as `0x${string}`) || "0xA87701CE9A52D43681600583a99c85b50DbE3150"

/** Demo ERC-7984 test token on Sepolia (from TokenOps faucet) */
export const DEMO_TOKEN_ADDRESS =
  "0xA8D7d56FEFa6cdf5348FAdAeaF44A0903f5A7a50" as `0x${string}`

// ─── ABIs ────────────────────────────────────────────────────────────────────

export const PROOF_GATE_ABI = [
  // ── Async (oracle-backed) proof requests ─────────────────────────────────
  // Returns requestId (=raw ebool handle). The Zama oracle calls fulfillDecrypt
  // in a 2nd tx to finalise. Listen for ProofIssued / ProofRejected events.
  {
    type: "function",
    name: "requestMinimumProof",
    inputs: [
      { name: "handle", type: "bytes32" },
      { name: "threshold", type: "uint64" },
      { name: "distributionId", type: "bytes32" },
      { name: "expiryDays", type: "uint256" },
    ],
    outputs: [{ name: "requestId", type: "bytes32" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "requestRangeProof",
    inputs: [
      { name: "handle", type: "bytes32" },
      { name: "rangeMin", type: "uint64" },
      { name: "rangeMax", type: "uint64" },
      { name: "distributionId", type: "bytes32" },
      { name: "expiryDays", type: "uint256" },
    ],
    outputs: [{ name: "requestId", type: "bytes32" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "issueSourceProof",
    inputs: [
      { name: "source", type: "address" },
      { name: "distributionId", type: "bytes32" },
      { name: "expiryDays", type: "uint256" },
    ],
    outputs: [{ name: "proofId", type: "bytes32" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "issueExactProof",
    inputs: [
      { name: "handle", type: "bytes32" },
      { name: "verifier", type: "address" },
      { name: "distributionId", type: "bytes32" },
      { name: "expiryDays", type: "uint256" },
    ],
    outputs: [{ name: "proofId", type: "bytes32" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "verifyProof",
    inputs: [{ name: "proofId", type: "bytes32" }],
    outputs: [
      { name: "valid", type: "bool" },
      { name: "proofType", type: "uint8" },
      { name: "holder", type: "address" },
      { name: "threshold", type: "uint64" },
      { name: "rangeMin", type: "uint64" },
      { name: "rangeMax", type: "uint64" },
      { name: "source", type: "address" },
      { name: "expiresAt", type: "uint256" },
    ],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "getProof",
    inputs: [{ name: "proofId", type: "bytes32" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "holder", type: "address" },
          { name: "proofType", type: "uint8" },
          { name: "threshold", type: "uint64" },
          { name: "rangeMin", type: "uint64" },
          { name: "rangeMax", type: "uint64" },
          { name: "source", type: "address" },
          { name: "verifier", type: "address" },
          { name: "issuedAt", type: "uint256" },
          { name: "expiresAt", type: "uint256" },
          { name: "valid", type: "bool" },
          { name: "distributionId", type: "bytes32" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "revokeProof",
    inputs: [{ name: "proofId", type: "bytes32" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "getHolderProofs",
    inputs: [{ name: "holder", type: "address" }],
    outputs: [{ name: "", type: "bytes32[]" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getPendingProof",
    inputs: [{ name: "requestId", type: "bytes32" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "holder", type: "address" },
          { name: "proofType", type: "uint8" },
          { name: "threshold", type: "uint64" },
          { name: "rangeMin", type: "uint64" },
          { name: "rangeMax", type: "uint64" },
          { name: "expiryDays", type: "uint256" },
          { name: "distributionId", type: "bytes32" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "gateway",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "setGateway",
    inputs: [{ name: "_gateway", type: "address" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "proofCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  // ── Events ────────────────────────────────────────────────────────────────
  {
    type: "event",
    name: "ProofRequested",
    inputs: [
      { name: "requestId", type: "bytes32", indexed: true },
      { name: "holder", type: "address", indexed: true },
      { name: "proofType", type: "uint8", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ProofRejected",
    inputs: [
      { name: "requestId", type: "bytes32", indexed: true },
      { name: "holder", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "ProofIssued",
    inputs: [
      { name: "proofId", type: "bytes32", indexed: true },
      { name: "holder", type: "address", indexed: true },
      { name: "proofType", type: "uint8", indexed: false },
      { name: "expiresAt", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ProofRevoked",
    inputs: [
      { name: "proofId", type: "bytes32", indexed: true },
      { name: "holder", type: "address", indexed: true },
    ],
  },
  {
    type: "event",
    name: "ProofVerified",
    inputs: [
      { name: "proofId", type: "bytes32", indexed: true },
      { name: "verifier", type: "address", indexed: true },
    ],
  },
] as const

export const PROOF_DROP_REGISTRY_ABI = [
  {
    type: "function",
    name: "registerDistribution",
    inputs: [
      { name: "dtype", type: "uint8" },
      { name: "name", type: "string" },
      { name: "tokenAddress", type: "address" },
      { name: "recipientCount", type: "uint256" },
    ],
    outputs: [{ name: "id", type: "bytes32" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "confirmReceipt",
    inputs: [{ name: "distributionId", type: "bytes32" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "receiveAndProve",
    inputs: [
      { name: "distributionId", type: "bytes32" },
      { name: "handle", type: "bytes32" },
      { name: "threshold", type: "uint64" },
      { name: "expiryDays", type: "uint256" },
    ],
    outputs: [{ name: "proofId", type: "bytes32" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "getOperatorDistributions",
    inputs: [{ name: "operator", type: "address" }],
    outputs: [{ name: "", type: "bytes32[]" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getDistribution",
    inputs: [{ name: "id", type: "bytes32" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "id", type: "bytes32" },
          { name: "operator", type: "address" },
          { name: "dtype", type: "uint8" },
          { name: "name", type: "string" },
          { name: "tokenAddress", type: "address" },
          { name: "recipientCount", type: "uint256" },
          { name: "createdAt", type: "uint256" },
          { name: "active", type: "bool" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getAllDistributions",
    inputs: [],
    outputs: [{ name: "", type: "bytes32[]" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "didReceive",
    inputs: [
      { name: "recipient", type: "address" },
      { name: "distributionId", type: "bytes32" },
    ],
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getDistributionCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "event",
    name: "DistributionCreated",
    inputs: [
      { name: "id", type: "bytes32", indexed: true },
      { name: "operator", type: "address", indexed: true },
      { name: "dtype", type: "uint8", indexed: false },
      { name: "name", type: "string", indexed: false },
      { name: "recipientCount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "RecipientRegistered",
    inputs: [
      { name: "distributionId", type: "bytes32", indexed: true },
      { name: "recipient", type: "address", indexed: true },
    ],
  },
] as const

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ProofData {
  holder: `0x${string}`
  proofType: number
  threshold: bigint
  rangeMin: bigint
  rangeMax: bigint
  source: `0x${string}`
  verifier: `0x${string}`
  issuedAt: bigint
  expiresAt: bigint
  valid: boolean
  distributionId: `0x${string}`
}

export interface DistributionData {
  id: `0x${string}`
  operator: `0x${string}`
  dtype: number
  name: string
  tokenAddress: `0x${string}`
  recipientCount: bigint
  createdAt: bigint
  active: boolean
}
