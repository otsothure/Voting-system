import { network } from "hardhat";
import fs from "fs";
import { candidateNames } from "./data/candidates.js";

const { viem, networkName } = await network.create();
console.log(`Deploying the Voting contract to ${networkName}...`);

const voting = await viem.deployContract("Voting", [candidateNames]);

console.log("Contract address:", voting.address);
fs.writeFileSync(
	"deployed-address.json",
	JSON.stringify({ address: voting.address }),
);
