// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @dev Test-only helper that mimics what the TokenOps SDK's
///      useDiscloseHandleToParty hook does in production:
///      accepts an encrypted allocation, stores it, and grants
///      ACL access to a target contract (e.g. ProofGate).
contract TestAllocHelper is ZamaEthereumConfig {
  mapping(address => euint64) public allocations;

  /// @param encAmount   externalEuint64 handle from the test's createEncryptedInput
  /// @param inputProof  ZK proof from createEncryptedInput
  /// @param target      Address to grant ACL (the ProofGate contract)
  function storeAndAllow(
    externalEuint64 encAmount,
    bytes calldata inputProof,
    address target
  )
    external
    returns (euint64 handle)
  {
    handle = FHE.fromExternal(encAmount, inputProof);
    FHE.allowThis(handle);
    FHE.allow(handle, msg.sender); // holder can decrypt their own value
    FHE.allow(handle, target);     // ProofGate can compute on it
    allocations[msg.sender] = handle;
  }
}
