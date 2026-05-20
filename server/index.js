import 'dotenv/config';
import path from 'path';
import express from 'express';
import mysql from 'mysql2/promise';
import session from 'express-session';
import { keccak256, toHex, encodePacked } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { isAuthenticated } from './middleware/auth.js';
import bcrypt from 'bcrypt'
import { relayerAccount, walletClient, contractAddress, abi, publicClient  } from './hardhatConfig.js'

const app = express();

const db = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
});

app.use(express.json());
app.use(express.static(path.join(import.meta.dirname, '../public')));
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
    res.sendFile(path.join(import.meta.dirname, '../private/app.html'));
});

app.get('/js/app.js', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login.html');
    }
    res.sendFile(path.join(import.meta.dirname, '../private/js/app.js'));
});

app.get('/api/candidates', isAuthenticated, async (_req, res) => {
    try {
        const candidates = await publicClient.readContract({
            address: contractAddress,
            abi: abi,
            functionName: 'getCandidates',
        });
        const formattedCandidates = candidates.map(c => ({
            ...c,
            voteCount: Number(c.voteCount)
        }));
        res.json(formattedCandidates);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/vote', isAuthenticated, async (req, res) => {
    try {
        const { candidateIndex } = req.body;
        const voter_id = req.session.user.voter_id;

        // Verify the voter hasn't already voted in the DB
        const [rows] = await db.execute('SELECT has_voted FROM voters WHERE voter_id = ?', [voter_id]);
        if (rows[0].has_voted) {
            return res.status(403).json({ error: 'You have already voted' });
        }
        // Hash the voter_id so it's anonymous on the blockchain
        const voterIdHash = keccak256(toHex(voter_id));

        // Submit the meta-transaction
        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: 'vote',
            args: [candidateIndex, voterIdHash], 
            account: relayerAccount
        });
        
        const txHash = await walletClient.writeContract(request);

        await db.execute('UPDATE voters SET has_voted = TRUE WHERE voter_id = ?', [voter_id]);

        res.json({ success: true, txHash });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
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

				const comp = bcrypt.compare(rows[0].pass, password);
        if (!comp) {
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
        const { voter_id } = req.body;
     
        const [rows] = await db.execute(
            'SELECT * FROM voters WHERE voter_id = ?', [voter_id]
        );

        if (rows.length === 0){
            return res.status(401).json({ error: 'Voter ID not found.' });
        }
				console.log(rows[0].pass)

        if (rows[0].pass && rows[0].pass !== '') {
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
				const hash = await bcrypt.hash(new_password, 10);
        await db.execute(
            'UPDATE voters SET pass = ? WHERE voter_id = ?', [hash, voter_id]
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
