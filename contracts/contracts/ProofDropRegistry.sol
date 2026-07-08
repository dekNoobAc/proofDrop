// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import "./ProofGate.sol";

/// @title ProofDropRegistry
/// @notice Tracks all distributions and links them to ProofGate.
contract ProofDropRegistry is Ownable {

    enum DistributionType { DISPERSE, AIRDROP, VESTING }

    struct Distribution {
        bytes32 id;
        address operator;
        DistributionType dtype;
        string  name;
        address tokenAddress;
        uint256 recipientCount;
        uint256 createdAt;
        bool    active;
    }

    ProofGate public immutable proofGate;

    mapping(bytes32 => Distribution) public distributions;
    mapping(address => bytes32[]) public operatorDistributions;
    mapping(address => mapping(bytes32 => bool)) public hasReceived;
    bytes32[] public allDistributions;

    event DistributionCreated(bytes32 indexed id, address indexed operator, DistributionType dtype, string name, uint256 recipientCount);
    event RecipientRegistered(bytes32 indexed distributionId, address indexed recipient);

    constructor(address _proofGate) Ownable(msg.sender) {
        require(_proofGate != address(0), "ProofDropRegistry: zero proofGate");
        proofGate = ProofGate(_proofGate);
    }

    /// @notice Operator registers a new distribution after running disperse/airdrop/vesting
    function registerDistribution(
        DistributionType dtype,
        string calldata  name,
        address          tokenAddress,
        uint256          recipientCount
    ) external returns (bytes32 id) {
        require(tokenAddress != address(0), "ProofDropRegistry: zero token");
        require(bytes(name).length > 0,     "ProofDropRegistry: empty name");

        id = keccak256(abi.encode(msg.sender, dtype, name, block.timestamp, recipientCount));
        distributions[id] = Distribution({
            id:             id,
            operator:       msg.sender,
            dtype:          dtype,
            name:           name,
            tokenAddress:   tokenAddress,
            recipientCount: recipientCount,
            createdAt:      block.timestamp,
            active:         true
        });
        operatorDistributions[msg.sender].push(id);
        allDistributions.push(id);

        emit DistributionCreated(id, msg.sender, dtype, name, recipientCount);
    }

    /// @notice Recipient confirms they received tokens in a distribution
    function confirmReceipt(bytes32 distributionId) external {
        require(distributions[distributionId].active, "ProofDropRegistry: not active");
        hasReceived[msg.sender][distributionId] = true;
        emit RecipientRegistered(distributionId, msg.sender);
    }

    // ─── View helpers ─────────────────────────────────────────────────────────

    function getOperatorDistributions(address operator) external view returns (bytes32[] memory) {
        return operatorDistributions[operator];
    }

    function getDistribution(bytes32 id) external view returns (Distribution memory) {
        return distributions[id];
    }

    function getAllDistributions() external view returns (bytes32[] memory) {
        return allDistributions;
    }

    function didReceive(address recipient, bytes32 distributionId) external view returns (bool) {
        return hasReceived[recipient][distributionId];
    }
}
