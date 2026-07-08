# ProofDrop — Confidential Token Distribution & Selective Disclosure Protocol

A fully on-chain confidential token distribution protocol where every payout amount is encrypted using Fully Homomorphic Encryption (FHE) via [fhEVM](https://github.com/zama-ai/fhevm) by Zama, and recipients can selectively disclose what they received — to anyone, on their own terms.

---

## Demo Video

[![VulnVault Demo](./screen.png)](https://youtu.be/1VkeAL_cIXw?si=qo17Gb8OYxdCc8bu)

---

## Cryptography Stack

ProofDrop uses two distinct cryptographic layers:

| Layer | Algorithm | Where Used |
|---|---|---|
| **Fully Homomorphic Encryption** | fhEVM (`euint64`) | All token amounts encrypted on-chain — payroll, airdrop allocations, vesting positions |
| **ERC-7984 Confidential Token** | TFHE-based encrypted balances | Transfers, operator approvals, and balance reads are all ciphertext operations |

**How the layers compose:**

```
Token distribution:
  Operator → CSV upload (addresses + amounts)
           → FHE encrypt each amount via Zama relayer   → euint64 handle
           → ERC-7984 confidentialTransfer(recipient, handle)

Selective disclosure:
  Recipient → chooseVerifier(address)
            → discloseHandleToParty(handle, verifier)   → ACL grant
            → Verifier calls ProofGate.verify(handle, minAmount)
            → FHE.gte(handle, threshold) → ebool         → oracle resolves
```

---

## Problems We Solve

Traditional token distributions expose everything. Amount sent, to whom, when — all visible on-chain forever. With FHE:

### 1. Amount Privacy

Payroll, airdrop, and grant amounts are `euint64` ciphertexts. Chain observers see that a transfer happened — they never see how much. Team members cannot see each other's salaries. Airdrop recipients cannot see each other's allocations.

### 2. Selective Disclosure on Demand

Recipients choose what to prove and to whom:
- **Minimum proof**: "I received ≥ $5,000 from CompanyX" — for tax or compliance
- **Range proof**: "My grant is between $10k–$50k" — for investor credibility
- **Source proof**: "This came from DAO Treasury X" — for provenance
- **Exact proof**: Re-encrypt to a specific verifier's address

All proofs are on-chain verifiable, time-limited, and revocable.

### 3. Three Distribution Primitives, One Interface

| Mode | Model | Use Case |
|---|---|---|
| **Payroll** (fhe-disperse) | Push — tokens go directly to recipient | DAO contractor payments |
| **Airdrop** (fhe-airdrop) | Pull — recipient claims with signed authorization | Community / investor distributions |
| **Grants** (fhe-vesting) | Pull — recipient claims vested amount over time | Team token allocations |

---

## Token Standard — ERC-7984

All distributions are denominated in **CTTT**, an [ERC-7984](https://eips.ethereum.org/EIPS/eip-7984) confidential token. ERC-7984 is an encrypted-balance token standard for fhEVM:

- **Balances are `euint64` ciphertexts** — the chain never sees a plaintext amount
- **Transfers are encrypted** — `confidentialTransfer` carries encrypted handles, not plaintext values
- **Operator pattern** — spenders must be approved as operators via `setOperator` (ERC-7984 equivalent of ERC-20 `approve`)

---

## Contracts (Sepolia)

### TokenOps SDK — Pre-deployed

| Contract | Description | Address |
|---|---|---|
| `FheDisperseV1` | Singleton bulk payroll contract. Per-user subwallet architecture. | [0x710dD9885Cc9986EfD234E7719483147a6d8DBb4](https://sepolia.etherscan.io/address/0x710dD9885Cc9986EfD234E7719483147a6d8DBb4) |
| `FheAirdropFactory` | Factory for confidential airdrop campaigns. Deploys one clone per campaign. | [0xbE6A3B78B36684fFee48De77d47Bc3393F5Acd4c](https://sepolia.etherscan.io/address/0xbE6A3B78B36684fFee48De77d47Bc3393F5Acd4c) |
| `FheVestingFactory` | Factory for confidential vesting managers. | [0xA87701CE9A52D43681600583a99c85b50DbE3150](https://sepolia.etherscan.io/address/0xA87701CE9A52D43681600583a99c85b50DbE3150) |
| `CTTT` | ERC-7984 confidential test token (6 decimals). | [0x258F9D60dc023870e4E3109c894D834D5377361a](https://sepolia.etherscan.io/address/0x258F9D60dc023870e4E3109c894D834D5377361a) |

### ProofDrop Custom Contracts

| Contract | Description | Address |
|---|---|---|
| `ProofGate.sol` | On-chain FHE threshold verifier. Verifies `handle ≥ minAmount` via `FHE.gte()` oracle. | [0x9D8b46628A9d0c603E1Fc1a040cad96D4122934C](https://sepolia.etherscan.io/address/0x9D8b46628A9d0c603E1Fc1a040cad96D4122934C) |
| `ProofDropRegistry.sol` | Registry linking disclosure handles to verifier addresses. Stores proof metadata on-chain. | [0x7f45295571c4433ed0f48E891309cf5c27be9870](https://sepolia.etherscan.io/address/0x7f45295571c4433ed0f48E891309cf5c27be9870) |

---

## Encrypted Fields at a Glance

| Field | Contract | Type | Privacy Benefit |
|---|---|---|---|
| Payroll amount per recipient | `FheDisperseV1` | `euint64` | Team cannot see each other's pay |
| Airdrop allocation per address | `FheAirdropClone` | `euint64` | Recipients cannot compare allocations |
| Vesting grant total | `FheVestingManager` | `euint64` | Equity stays confidential pre-cliff |
| Vesting claimable amount | `FheVestingManager` | `euint64` | Ongoing vesting balance hidden |
| CTTT wallet balance | `CTTT (ERC-7984)` | `euint64` | Balance never readable on-chain |
| ProofGate threshold check | `ProofGate` | `ebool` | "Pass/fail" only — amount not revealed |

---

## Architecture & Distribution Flows

### System Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                      Frontend (Next.js 15)                           │
│     TokenOps SDK — wagmi v2 — viem — @zama-fhe/react-sdk             │
└────────────────────────────┬─────────────────────────────────────────┘
                             │ euint64 handles + inputProofs
                             ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       Sepolia Testnet (fhEVM)                        │
│                                                                      │
│  ┌─────────────────┐    ┌──────────────────┐    ┌────────────────┐   │
│  │  FheDisperseV1  │    │ FheAirdropFactory│    │FheVestingFctry │   │
│  │  (push payroll) │    │ (pull airdrop)   │    │(pull vesting)  │   │
│  └────────┬────────┘    └────────┬─────────┘    └───────┬────────┘   │
│           │                     │                       │            │
│           └─────────────────────┴───────────────────────┘            │
│                                 │ euint64 handles                    │
│                    ┌────────────▼────────────┐                       │
│                    │   CTTT (ERC-7984)        │                      │
│                    │  euint64 balances        │                      │
│                    └────────────┬────────────┘                       │
│                                 │ disclose handle to verifier        │
│                    ┌────────────▼────────────┐                       │
│                    │       ProofGate          │                      │
│                    │  FHE.gte(handle, min)    │                      │
│                    │  → ebool oracle result   │                      │
│                    └─────────────────────────┘                       │
│                    ┌─────────────────────────┐                       │
│                    │  ProofDropRegistry       │                      │
│                    │  (on-chain proof index)  │                      │
│                    └─────────────────────────┘                       │
│                    ┌─────────────────────────┐                       │ 
│                    │     Zama KMS / Relayer   │                      │
│                    │     (off-chain FHE)      │                      │ 
│                    └─────────────────────────┘                       │
└──────────────────────────────────────────────────────────────────────┘
```

---

### Flow 1 — Payroll (fhe-disperse)

```
Operator
 │
 ├─1─► Register (one-time): creates 2 ERC-1167 subwallets per operator
 │
 ├─2─► Approve CTTT on subwallets (ERC-7984 operator approval)
 │
 ├─3─► Upload CSV: [ { address: "0xAlice", amount: 1200 }, ... ]
 │
 ├─4─► FheDisperseV1.disperse(token, recipients, amounts)
 │         For each recipient:
 │         → Zama relayer encrypts amount → euint64 handle
 │         → ERC-7984.confidentialTransfer(recipient, handle)
 │         All amounts in one tx — recipients cannot compare
 │
 └─5─► [Optional] Disclose handle to verifier
           discloseHandleToParty(handle, verifier)
           → verifier can call ProofGate.verify(handle, minAmount)

Chain sees: wallet → contract call, recipient addresses — amounts are euint64 ✓
```

---

### Flow 2 — Airdrop (fhe-airdrop)

```
Operator
 │
 ├─1─► Approve AirdropFactory as ERC-7984 operator (setOperator)
 │
 ├─2─► createAndFundConfidentialAirdrop(token, totalAmount, claimWindowEnd)
 │         → deploys clone contract at deterministic address
 │         → funds clone with encrypted totalAmount
 │
 ├─3─► For each recipient in CSV:
 │         encryptUint64(amount, contractAddress, recipientAddress)
 │         → { handle, inputProof }
 │         signClaimAuthorization(airdropAddress, recipient, handle)
 │         → { signature }
 │         deliver { encryptedInput, signature } to recipient off-chain
 │
Recipient
 │
 ├─4─► FheAirdropClone.claim(encryptedInput, signature)
 │         → verifies EIP-712 signature
 │         → transfers euint64 from clone to recipient
 │
 └─5─► getClaimAmount() → Zama KMS decrypts client-side → sees own amount

Chain sees: campaign address, claim events — individual amounts are euint64 ✓
```

---

### Flow 3 — Grants / Vesting (fhe-vesting)

```
Operator
 │
 ├─1─► createManagerAndGetAddress(token, splitEnabled, pausableEnabled)
 │         → deploys VestingManager clone
 │
 ├─2─► Approve VestingManager as ERC-7984 operator (setOperator)
 │
 ├─3─► For each recipient: createVesting({ params, amount })
 │         → Zama relayer encrypts amount → euint64 handle
 │         → VestingManager stores schedule + encrypted allocation
 │         → One MetaMask tx per recipient (gas: ~21M — requires no-cap RPC)
 │
Recipient (at any time during vesting)
 │
 ├─4─► getTotalAllocation(vestingId) → KMS decrypts → sees own total grant
 │
 ├─5─► getClaimableAmount(vestingId) → KMS decrypts → sees vested so far
 │
 └─6─► claim(vestingId) → receives euint64 of claimable tokens

Chain sees: vesting IDs, claim events — grant sizes are euint64 ✓
```

---

### Flow 4 — Selective Disclosure (ProofGate)

```
Recipient (proves their allocation to a verifier)
 │
 ├─1─► Choose handle (from payroll, airdrop, or vesting)
 │
 ├─2─► discloseHandleToParty(handle, verifierAddress)
 │         → ERC-7984 ACL: grants verifier read permission on euint64
 │
 ├─3─► Register in ProofDropRegistry(handle, verifier, minThreshold)
 │
Verifier
 │
 ├─4─► ProofGate.requestVerification(handle, minAmount)
 │         → FHE.gte(handle, FHE.asEuint64(minAmount)) → ebool
 │         → FHE.makePubliclyDecryptable(result)
 │         → Zama oracle resolves → true/false
 │
 └─5─► ProofGate.getResult(requestId) → "PASS" or "FAIL"

Chain sees: verifier address, threshold used, pass/fail — exact amount never revealed ✓
```

---

## Key Design Principle — ERC-7984 Operator Pattern

Every FHE transfer requires explicit operator approval. Without it, the contract reverts with `ERC7984UnauthorizedSpender` (`0x79f2cb38`):

```solidity
// Required BEFORE any FHE distribution
// One-time per (token, spender, account) tuple
setOperator(token, spenderContract, operatorAddress)

// Then the spender can move encrypted tokens
ERC7984.confidentialTransferFrom(from, to, euint64Handle)
```

Applied in ProofDrop to:
- `FheDisperseV1` — before payroll disperse
- `FheAirdropFactory` — before airdrop creation and funding
- `FheVestingManager` — before vesting grant creation

---

## Quick Start

### Prerequisites

- Node.js 22+ (`nvm use 22`)
- MetaMask with Sepolia network
- Ankr or similar RPC with no gas cap (FHE txs require ~21M gas)

### Installation

```bash
cd frontend && npm install
```

### Environment Setup

```bash
cp frontend/.env.local.example frontend/.env.local
# Addresses are already deployed on Sepolia — see contract table above
```

### Run Frontend

```bash
cd frontend
npm run dev        # development — http://localhost:3000
npm run build      # production build check
```

### Get Test Tokens (CTTT)

Navigate to `/faucet` in the app and click **Mint CTTT**. Each mint gives 1,000 CTTT (ERC-7984 confidential tokens on Sepolia).

---

## Project Structure

```
proofDrop/
├── contracts/
│   ├── ProofGate.sol               # FHE threshold verifier — FHE.gte() oracle
│   └── ProofDropRegistry.sol       # On-chain disclosure + proof index
├── frontend/
│   ├── app/
│   │   ├── page.tsx                # Dashboard
│   │   ├── payroll/                # fhe-disperse UI (CSV → encrypted payroll)
│   │   ├── airdrop/                # fhe-airdrop UI (create + fund + sign claims)
│   │   ├── grants/                 # fhe-vesting UI (deploy manager + create grants)
│   │   └── proofgate/              # ProofGate selective disclosure UI
│   ├── components/
│   │   ├── payroll/PayrollForm.tsx  # Disperse with ERC-7984 operator approval
│   │   ├── airdrop/CampaignForm.tsx # Airdrop create + fund + sign
│   │   ├── grants/
│   │   │   ├── ManagerSetup.tsx    # Deploy VestingManager clone
│   │   │   └── VestingForm.tsx     # Per-recipient createVesting (one FHE tx each)
│   │   └── shared/
│   │       ├── CSVUploader.tsx     # Parse address,amount CSV
│   │       └── EncryptionLoader.tsx # FHE encryption progress UI
│   ├── lib/
│   │   ├── wagmi.ts                # wagmi config (QuickNode transport)
│   │   └── contracts.ts            # Contract addresses from env
│   └── app/
│       └── providers.tsx           # WagmiProvider + ZamaProvider (Ankr relayer)
└── README.md
```

---

## SDK Used

| SDK Package | Version | Purpose |
|---|---|---|
| `@tokenops/sdk/fhe-disperse` | latest | Confidential bulk payroll |
| `@tokenops/sdk/fhe-airdrop` | latest | Confidential airdrop campaigns |
| `@tokenops/sdk/fhe-vesting` | latest | Confidential vesting schedules |
| `@zama-fhe/react-sdk` | 2.5.0 | ZamaProvider, WagmiSigner, FHE relayer |

---

## Available Scripts

| Script | Description |
|---|---|
| `cd frontend && npm run dev` | Start frontend dev server |
| `cd frontend && npm run build` | Production build |

---

## Further Reading

- [TokenOps SDK Documentation](https://docs.tokenops.xyz)
- [fhEVM Documentation](https://docs.zama.ai/fhevm)
- [ERC-7984 Standard](https://eips.ethereum.org/EIPS/eip-7984)
- [OpenZeppelin Confidential Contracts](https://docs.openzeppelin.com/confidential-contracts/token)
- [OpenZeppelin Audit (Disperse + Vesting)](https://www.openzeppelin.com/news/token-operations-fhe-contracts-audit)

---

**Built with [Zama fhEVM](https://github.com/zama-ai/fhevm) × [TokenOps SDK](https://docs.tokenops.xyz)**
