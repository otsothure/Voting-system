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
    mapping(address => bool) public hasVoted;
		mapping(address => bool) public isWhitelisted;
    Candidate[] public candidates;

    event Voted(address indexed voter, Candidate candidate);

    constructor(string[] memory _candidateNames) {
			owner = msg.sender;
			for (uint256 i = 0; i < _candidateNames.length; i++) {
				candidates.push(Candidate({
					name: _candidateNames[i],
					voteCount: 0
				}));
			}
    }

		function vote(uint256 candidateIndex, bytes memory signature, address voterAddress) public {
		  require(candidateIndex < candidates.length, "Not a valid candidate index.");
			require(isWhitelisted[voterAddress], "Address is not whitelisted");
			require(!hasVoted[voterAddress], "Already voted");

			bytes32 messageHash = keccak256(abi.encodePacked(candidateIndex, voterAddress));
			bytes32 ethSignedMessageHash = MessageHashUtils.toEthSignedMessageHash(messageHash);

			address signer = ethSignedMessageHash.recover(signature);
			require(signer == voterAddress, "Invalid signature");

			hasVoted[voterAddress] = true;
			candidates[candidateIndex].voteCount++;
			emit Voted(voterAddress, candidates[candidateIndex]);
		}

		function getCandidates() public view returns (Candidate[] memory) {
			return candidates;
		}

		function getCandidate(uint256 candidateIndex) public view returns (Candidate memory) {
			return candidates[candidateIndex];
		}

		function whitelist(address voter) public {
			require(msg.sender == owner, "Only owner can whitelist");
			isWhitelisted[voter] = true; 
		}
}
