import { network } from "hardhat";
import fs from "fs";
import { candidateNames } from "./data/candidates.js";

// Creates a test network or connects to one provided in --network flag
const { viem } = await network.create();
const client = await viem.getPublicClient();

const deployData = JSON.parse(
	fs.readFileSync("deployed-address.json", "utf-8"),
);
const contractAddress = deployData.address as `0x${string}`;

const voting = await viem.getContractAt("Voting", contractAddress);

console.log("Contract address:", voting.address);

const candidateToVoteFor = candidateNames[0];
console.log(`Voting for ${candidateToVoteFor}...`);

try {
	// Hardhat provides test accounts -> calling write will select first of them and use that
	const tx = await voting.write.vote([candidateToVoteFor]);

	console.log(`Waiting for the vote transaction to confirm...`);
	await client.waitForTransactionReceipt({ hash: tx, confirmations: 1 });

	console.log("Vote cast successfully!");
} catch (error: any) {
	if (error.message.includes("You have already voted.")) {
		console.error("Error: You have already voted for a candidate!");
		process.exit(0);
	} else {
		console.error(
			"An unexpected error occurred:",
			error.shortMessage || error.message,
		);
	}
	process.exit(1);
}
