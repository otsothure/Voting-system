# Voting System

Read more about hardhat at the [HardHat Docs](https://hardhat.org/docs)

## Prerequisites

- [Node.js](https://nodejs.org/) (v22 or later)
- Any node package manager (I used bun here)

## Getting Started

### 1. Installation

Clone the repository and install the dependencies:

```bash
git clone git@github.com:otsothure/Voting-system.git
cd Voting-system
bun i
```

### 2. Running a Local Node

To deploy and interact with the contract,
you first need to run a local Hardhat blockchain node:

```bash
bun hardhat node
```

This will start a local Ethereum node
and provide you with several test accounts and their private keys.

### 3. Deployment

In a new terminal, deploy the `Voting` smart contract to the local Hardhat network.
The deployment script uses the candidate names from `scripts/data/candidates.ts`.

```bash
bun hardhat run scripts/deploy.ts --network localhost
```

After successful deployment, the contract's address will be saved in `deployed-address.json`.

### 4. Interacting with the Contract

#### Casting a Vote

This currently uses a singular address to vote for a singular candidate
(first in candidates.ts). So it will fail on subsequent votes.

```bash
bun hardhat run scripts/vote.ts --network localhost
```

#### Checking Vote Counts

To see the current results of the election, run the `getVotes.ts` script:

```bash
bun hardhat run scripts/getVotes.ts --network localhost
```

This will fetch the vote counts for all candidates and print them to the console.


# Docker

Install Docker (and possibly docker-compose)
Run 
```bash
docker compose up -d --build
```

Login page can be accessed by 
```bash
http://localhost/login.html
```
Local database can be viewed using phpMyAdmin sql-client running on 
```bash
http://localhost:8080
```

If changes are made run 
```bash
docker compose down -v
```

and then run 
```bash
docker compose up -d --build
```
