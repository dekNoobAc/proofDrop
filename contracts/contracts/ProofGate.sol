// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title ProofGate
/// @notice Issues selective disclosure proofs for confidential token distributions.
/// @dev Operators (disperse / airdrop / vesting callers) call issueProof directly.
contract ProofGate is Ownable {

    enum ProofType { MINIMUM, RANGE, SOURCE, EXACT }

    struct Proof {
        address holder;
        ProofType proofType;
        uint64  threshold;
        uint64  rangeMin;
        uint64  rangeMax;
        address source;
        address verifier;
        uint256 issuedAt;
        uint256 expiresAt;
        bytes32 distributionId;
        bool    valid;
    }

    mapping(bytes32 => Proof) public proofs;
    mapping(address => bytes32[]) public holderProofs;
    mapping(address => bool) public authorizedIssuers;
    uint256 public proofCount;

    event ProofIssued(bytes32 indexed proofId, address indexed holder, ProofType proofType, uint256 expiresAt);
    event ProofRevoked(bytes32 indexed proofId, address indexed holder);
    event ProofVerified(bytes32 indexed proofId, address indexed verifier);
    event IssuerSet(address indexed issuer, bool authorized);

    modifier onlyIssuer() {
        require(authorizedIssuers[msg.sender] || msg.sender == owner(), "ProofGate: not authorized");
        _;
    }

    constructor() Ownable(msg.sender) {
        authorizedIssuers[msg.sender] = true;
    }

    function setIssuer(address issuer, bool authorized) external onlyOwner {
        require(issuer != address(0), "ProofGate: zero address");
        authorizedIssuers[issuer] = authorized;
        emit IssuerSet(issuer, authorized);
    }

    function issueMinimumProof(
        address holder,
        uint64  threshold,
        bytes32 distributionId,
        uint256 expiryDays
    ) external onlyIssuer returns (bytes32 proofId) {
        require(holder != address(0), "ProofGate: zero holder");
        require(threshold > 0,        "ProofGate: zero threshold");
        return _storeProof(holder, ProofType.MINIMUM, threshold, 0, 0, address(0), address(0), expiryDays, distributionId);
    }

    function issueRangeProof(
        address holder,
        uint64  rangeMin,
        uint64  rangeMax,
        bytes32 distributionId,
        uint256 expiryDays
    ) external onlyIssuer returns (bytes32 proofId) {
        require(holder != address(0), "ProofGate: zero holder");
        require(rangeMin < rangeMax,  "ProofGate: invalid range");
        return _storeProof(holder, ProofType.RANGE, 0, rangeMin, rangeMax, address(0), address(0), expiryDays, distributionId);
    }

    function issueSourceProof(
        address holder,
        address source,
        bytes32 distributionId,
        uint256 expiryDays
    ) external onlyIssuer returns (bytes32 proofId) {
        require(holder != address(0), "ProofGate: zero holder");
        require(source != address(0), "ProofGate: zero source");
        return _storeProof(holder, ProofType.SOURCE, 0, 0, 0, source, address(0), expiryDays, distributionId);
    }

    function issueExactProof(
        address holder,
        address verifier,
        bytes32 distributionId,
        uint256 expiryDays
    ) external onlyIssuer returns (bytes32 proofId) {
        require(holder   != address(0), "ProofGate: zero holder");
        require(verifier != address(0), "ProofGate: zero verifier");
        return _storeProof(holder, ProofType.EXACT, 0, 0, 0, address(0), verifier, expiryDays, distributionId);
    }

    function verifyProof(bytes32 proofId)
        external
        returns (
            bool      valid,
            ProofType proofType,
            address   holder,
            uint64    threshold,
            uint64    rangeMin,
            uint64    rangeMax,
            address   source,
            uint256   expiresAt
        )
    {
        Proof storage p = proofs[proofId];
        require(p.issuedAt > 0, "ProofGate: proof does not exist");

        bool notExpired = block.timestamp < p.expiresAt;
        bool stillValid = p.valid && notExpired;
        if (p.valid && !notExpired) p.valid = false;

        emit ProofVerified(proofId, msg.sender);
        return (stillValid, p.proofType, p.holder, p.threshold, p.rangeMin, p.rangeMax, p.source, p.expiresAt);
    }

    function revokeProof(bytes32 proofId) external {
        require(proofs[proofId].holder == msg.sender, "ProofGate: not holder");
        proofs[proofId].valid = false;
        emit ProofRevoked(proofId, msg.sender);
    }

    function getHolderProofs(address holder) external view returns (bytes32[] memory) {
        return holderProofs[holder];
    }

    function _storeProof(
        address   holder,
        ProofType proofType,
        uint64    threshold,
        uint64    rangeMin,
        uint64    rangeMax,
        address   source,
        address   verifier,
        uint256   expiryDays,
        bytes32   distributionId
    ) internal returns (bytes32 proofId) {
        proofCount++;
        uint256 expiresAt = block.timestamp + (expiryDays * 1 days);
        proofId = keccak256(abi.encode(holder, proofType, proofCount, block.timestamp));

        proofs[proofId] = Proof({
            holder:         holder,
            proofType:      proofType,
            threshold:      threshold,
            rangeMin:       rangeMin,
            rangeMax:       rangeMax,
            source:         source,
            verifier:       verifier,
            issuedAt:       block.timestamp,
            expiresAt:      expiresAt,
            distributionId: distributionId,
            valid:          true
        });
        holderProofs[holder].push(proofId);

        emit ProofIssued(proofId, holder, proofType, expiresAt);
    }
}
