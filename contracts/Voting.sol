// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "hardhat/console.sol";

contract Voting {
    address public owner;
    mapping(string => uint256) public votes;
    mapping(address => bool) public hasVoted;
    string[] public candidates;

    event Voted(address indexed voter, string candidate);

    constructor(string[] memory _candidateNames) {
        owner = msg.sender;
        candidates = _candidateNames;
    }

    function vote(string memory candidateName) public {
        require(!hasVoted[msg.sender], "You have already voted.");
        
        bool validCandidate = false;
        for (uint i = 0; i < candidates.length; i++) {
            if (keccak256(abi.encodePacked(candidates[i])) == keccak256(abi.encodePacked(candidateName))) {
                validCandidate = true;
                break;
            }
        }
        require(validCandidate, "Not a valid candidate.");

        hasVoted[msg.sender] = true;
        votes[candidateName]++;
        emit Voted(msg.sender, candidateName);
    }

		function getCandidates() public view returns (string[] memory) {
			return candidates;
		}

    function getVotes(string memory candidateName) public view returns (uint256) {
        return votes[candidateName];
    }

    function getAllVotes() public view returns (string[] memory, uint256[] memory) {
        uint256[] memory voteCounts = new uint256[](candidates.length);
        for (uint i = 0; i < candidates.length; i++) {
            voteCounts[i] = votes[candidates[i]];
        }
        return (candidates, voteCounts);
    }
}
