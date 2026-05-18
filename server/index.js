import 'dotenv/config';
import path from 'path';
import express from 'express';
import mysql from 'mysql2/promise';
import session from 'express-session';
import { createPublicClient, http } from 'viem';
import { hardhat } from 'viem/chains';
import VotingContract from '../artifacts/contracts/Voting.sol/Voting.json' with { type: 'json' };
import contractInfo from '../deployed-address.json' with { type: 'json' };
import { isAuthenticated } from './middleware/auth.js';
import {dirname} from 'node:path';
import { fileURLToPath } from 'url';

const { address: contractAddress } = contractInfo;
const app = express();
const abi = VotingContract.abi;
const __dirname = dirname(fileURLToPath(import.meta.url));

const client = createPublicClient({
	chain: hardhat,
	transport: http(process.env.HARDHAT_RPC_URL)
});

app.use(session({
    secret: process.env.SESSION,
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false,
        httpOnly: true,
        maxAge: 1000 * 60 * 60  // 1 hour
    }
}));

app.get('/app.html', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login.html');
    }
    res.sendFile(path.join(__dirname, '../private/app.html'));
});

app.get('/js/app.js', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login.html');
    }
    res.sendFile(path.join(__dirname, '../private/js/app.js'));
});

app.get('/api/candidates', isAuthenticated, async (_req, res) => {
    try {
        const candidates = await client.readContract({
            address: contractAddress,
            abi: abi,
            functionName: 'getCandidates',
        });
        res.json(candidates);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

const db = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
});

app.post('/verify', async (req, res) => {
    try {
        const { voter_id, password } = req.body;  // ← add password

        const [rows] = await db.execute(
            'SELECT * FROM voters WHERE voter_id = ?', [voter_id]
        );

        if (rows.length === 0) {
            return res.status(401).json({ error: 'Invalid Voter ID' });
        }

        if (rows[0].pass !== password) {
            return res.status(401).json({ error: 'Incorrect password.' });
        }

        if (rows[0].has_voted) {
            return res.status(403).json({ error: 'You have already voted' });
        }

        req.session.user = { voter_id };
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/check', async (req, res) => {
    try {
        const { voter_id,  new_password } = req.body;
     
        const [rows] = await db.execute(
            'SELECT * FROM voters WHERE voter_id = ?', [voter_id]
        );

        if (rows.length === 0){
            return res.status(401).json({ error: 'Voter ID not found.' });
        }

        if (rows[0].pass !== '') {
            return res.status(401).json({ error: 'You already have a password. Please go back and login using it.' });
        }

        res.json({ success: true });

    } catch (err) {

        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


app.post('/set-password', async (req, res) => {
    try {
        const { voter_id, new_password } = req.body;

        await db.execute(
            'UPDATE voters SET pass = ? WHERE voter_id = ?', [new_password, voter_id]
        );

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

app.listen(8000, () => console.log('Running on port 8000'));
