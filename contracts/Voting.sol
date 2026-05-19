// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "hardhat/console.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

contract Voting {
		using ECDSA for bytes32;

		struct Candidate {
			string name;
			uint voteCount;
		}

    address public owner;
    mapping(bytes32 => bool) public hasVoted;
    Candidate[] public candidates;

    constructor(string[] memory _candidateNames) {
			owner = msg.sender;
			for (uint256 i = 0; i < _candidateNames.length; i++) {
				candidates.push(Candidate({
					name: _candidateNames[i],
					voteCount: 0
				}));
			}
    }

    function vote(
        uint256 candidateIndex,
        bytes32 voterIdHash,
        address ephemeralAddress,
        bytes memory userSignature,
        bytes memory backendTicketSignature
    ) public {
        require(!hasVoted[voterIdHash], "Already voted");
        require(candidateIndex < candidates.length, "Invalid candidate");

        // 1. Verify the backend authorized this ephemeral address for this voter ID
        bytes32 ticketHash = keccak256(abi.encodePacked(voterIdHash, ephemeralAddress));
        bytes32 ethSignedTicketHash = MessageHashUtils.toEthSignedMessageHash(ticketHash);
        require(ethSignedTicketHash.recover(backendTicketSignature) == owner, "Invalid backend ticket");

        // 2. Verify the user signed the vote with the authorized ephemeral address
        bytes32 voteHash = keccak256(abi.encodePacked(candidateIndex, voterIdHash));
        bytes32 ethSignedVoteHash = MessageHashUtils.toEthSignedMessageHash(voteHash);
        require(ethSignedVoteHash.recover(userSignature) == ephemeralAddress, "Invalid user signature");

        hasVoted[voterIdHash] = true;
        candidates[candidateIndex].voteCount++;
    }

		function getCandidates() public view returns (Candidate[] memory) {
			return candidates;
		}

		function getCandidate(uint256 candidateIndex) public view returns (Candidate memory) {
			return candidates[candidateIndex];
		}
}
