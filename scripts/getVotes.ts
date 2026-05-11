import { network } from "hardhat";
import fs from "fs";

const { viem } = await network.create();

const deployData = JSON.parse(
	fs.readFileSync("deployed-address.json", "utf-8"),
);
const contractAddress = deployData.address as `0x${string}`;

const voting = await viem.getContractAt("Voting", contractAddress);

const [candidates, voteCounts] = await voting.read.getAllVotes();

console.log("--- Current Vote Counts ---");
for (let i = 0; i < candidates.length; i++) {
	console.log(`${candidates[i]}: ${voteCounts[i]} votes`);
}
