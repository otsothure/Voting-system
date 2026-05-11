# Voting-system

Members: Eemeli Koikkalainen, Niko Oinonen, Otso Thure

## Project overview

Democratic participation depends on systems that citizens can trust. Traditional voting mechanisms share a common weakness: they rely on a central authority to count, report and safeguard votes. Voters must trust that authority, yet have little ability to independently verify outcomes. Fraud, tampering, and opaque auditing processes have eroded confidence in elections across many contexts

## Blockchain concepts

Some concepts we wish to demonstrate with this project.

#### Immutability

Once a vote is recorded as a transaction on the blockchain, it becomes part of a cryptographically linked chain of blocks

#### Decentralisation

The voting logic will live entirely inside a smart contract deployed on the blockchain, not on a privately controlled application server. This means no single organisation can manipulate vote totals or selectively exclude voters after deployment.

#### Cryptographic Identity

Rather than usernames and passwords, voters authenticate using a blockchain wallet. Each wallet address is derived from an asymmetric key pair: the private key signs transactions, and the public address uniquely identifies the voter on-chain

## Technical tools

#### Web-app

- Plain js, html and css

#### Blockchain

- Solidity for smart contract
- Some blockchain testing framework. Options right now include hardhat
