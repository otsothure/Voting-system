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

    function vote(uint256 candidateIndex, bytes32 voterIdHash) public {
        require(msg.sender == owner, "Only the backend can cast votes");
        require(!hasVoted[voterIdHash], "Already voted");
        require(candidateIndex < candidates.length, "Invalid candidate");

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
