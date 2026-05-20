import contractInfo from "../deployed-address.json" with { type: "json" };
import { privateKeyToAccount } from "viem/accounts";
import { createPublicClient, http, createWalletClient } from "viem";
import { hardhat } from "viem/chains";
import VotingContract from "../artifacts/contracts/Voting.sol/Voting.json" with {
	type: "json",
};

export const { address: contractAddress } = contractInfo;
export const abi = VotingContract.abi;

export const publicClient = createPublicClient({
	chain: hardhat,
	transport: http(process.env.HARDHAT_RPC_URL),
});

export const relayerAccount = privateKeyToAccount(
	process.env.RELAYER_PRIVATE_KEY,
);
export const walletClient = createWalletClient({
	account: relayerAccount,
	chain: hardhat,
	transport: http(process.env.HARDHAT_RPC_URL),
});
