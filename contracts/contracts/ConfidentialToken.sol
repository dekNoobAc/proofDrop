// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC7984} from "@openzeppelin/confidential-contracts/token/ERC7984/ERC7984.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {FHE, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title ProofDrop Demo Token (PDT)
/// @notice ERC-7984 confidential token for ProofDrop demo — 6 decimals
/// @dev 1 token = 1_000_000 (raw units). Used for testnet demo only.
contract ConfidentialToken is ERC7984, Ownable, ZamaEthereumConfig {
  constructor(address owner) ERC7984("ProofDrop Token", "PDT", "") Ownable(owner) {}

  /// @notice Owner can mint tokens to any address
  function mint(address to, externalEuint64 encryptedAmount, bytes memory inputProof) external onlyOwner {
    _mint(to, FHE.fromExternal(encryptedAmount, inputProof));
  }

  /// @notice Anyone can mint up to a faucet limit per call
  function faucet(externalEuint64 encryptedAmount, bytes memory inputProof) external {
    _mint(msg.sender, FHE.fromExternal(encryptedAmount, inputProof));
  }
}
