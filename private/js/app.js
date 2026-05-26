const TOTAL_VOTERS = 9; // matches the number of seeded voter IDs in schema.sql

// Helper Functions

function showError(msg) {
    const box = document.getElementById("errorbox");
    box.textContent = msg;
    box.style.display = "block";
    document.getElementById("successbox").style.display = "none";
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function showSuccess(txHash) {
    const short = txHash.slice(0, 10) + "..." + txHash.slice(-6);
    const box = document.getElementById("successbox");
    box.innerHTML = `
        <div style="margin-bottom:6px;">Vote cast successfully!</div>
        <div class="tx-box">
            <span class="tx-hash-short" title="${txHash}">${short}</span>
            <button class="copy-btn" onclick="navigator.clipboard.writeText('${txHash}').then(()=>{ this.textContent='Copied!'; setTimeout(()=>this.textContent='Copy TX',1500); })">Copy TX</button>
        </div>
    `;
    box.style.display = "block";
    document.getElementById("errorbox").style.display = "none";
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function clearMessages() {
    document.getElementById("errorbox").style.display = "none";
    document.getElementById("successbox").style.display = "none";
}

// Confetti

function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = Array.from({ length: 120 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        w: 8 + Math.random() * 8,
        h: 4 + Math.random() * 4,
        color: ["#1e3a5f","#2d6a9f","#ffc107","#28a745","#dc3545","#17a2b8"][Math.floor(Math.random()*6)],
        rot: Math.random() * 360,
        speed: 2 + Math.random() * 4,
        rotSpeed: (Math.random() - 0.5) * 4,
    }));

    let frame;
    let elapsed = 0;

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
            p.y += p.speed;
            p.rot += p.rotSpeed;
            if (p.y > canvas.height) { p.y = -20; p.x = Math.random() * canvas.width; }
            ctx.save();
            ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
            ctx.rotate((p.rot * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        });
        elapsed++;
        if (elapsed < 180) {
            frame = requestAnimationFrame(draw);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    cancelAnimationFrame(frame);
    elapsed = 0;
    draw();
}

// Podium

const MEDALS = ["🥇", "🥈", "🥉"];
const PODIUM_CLASSES = ["first", "second", "third"];

function renderPodium(candidates) {
    const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
    const podium = document.getElementById("podium-row");
    podium.innerHTML = sorted.map((c, i) => `
        <div class="podium-item ${PODIUM_CLASSES[i] || ''}">
            <div class="medal">${MEDALS[i] || "🎖️"}</div>
            <div class="p-name">${c.name}</div>
            <div class="p-votes">${c.voteCount} vote${c.voteCount !== 1 ? "s" : ""}</div>
        </div>
    `).join("");
}

// Stats

function renderStats(totalVotes) {
    document.getElementById("total-votes").textContent = totalVotes;
    const remaining = Math.max(0, TOTAL_VOTERS - totalVotes);
    document.getElementById("voters-remaining").textContent = remaining;
    const pct = Math.round((totalVotes / TOTAL_VOTERS) * 100);
    document.getElementById("turnout-pct").textContent = pct + "%";
}

// Candidates list

function renderCandidates(candidates, totalVotes, hasVoted) {
    const maxVotes = Math.max(...candidates.map(c => c.voteCount));
    const list = document.getElementById("candidates-list");
    list.innerHTML = "";

    candidates.forEach((candidate, index) => {
        const pct = totalVotes > 0 ? Math.round((candidate.voteCount / totalVotes) * 100) : 0;
        const isLeading = candidate.voteCount === maxVotes && totalVotes > 0;
        const barColor = isLeading ? "#28a745" : "#2d6a9f";

        const el = document.createElement("div");
        el.className = "candidate-row";
        el.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    ${isLeading && totalVotes > 0 ? '<span class="badge bg-success me-1" style="font-size:0.65rem;">LEADING</span>' : ""}
                    <span class="candidate-name">${candidate.name}</span>
                    <div class="candidate-meta">${candidate.voteCount} vote${candidate.voteCount !== 1 ? "s" : ""} &middot; ${pct}%</div>
                </div>
                <button
                    class="btn btn-success btn-sm btn-vote btn-logout"
                    style="border-radius:20px; padding:5px 16px; font-size:0.82rem; background:#28a745; color:white; border:none;"
                    data-index="${index}"
                    ${hasVoted ? "disabled" : ""}
                >${hasVoted ? "Voted" : "Vote"}</button>
            </div>
            <div class="progress">
                <div class="progress-bar" style="width:0%; background:${barColor};" data-target="${pct}"></div>
            </div>
        `;
        list.appendChild(el);
    });

    // Animate progress bars after a short delay
    setTimeout(() => {
        document.querySelectorAll(".progress-bar[data-target]").forEach(bar => {
            bar.style.width = bar.getAttribute("data-target") + "%";
        });
    }, 80);
}

// Main load

let hasVoted = false;

async function loadCandidates() {
    try {
        const response = await fetch("/api/candidates");
        if (!response.ok) {
            if (response.status === 403) { window.location.href = "/login.html"; return; }
            const { error } = await response.json();
            throw new Error(error || `HTTP error! status: ${response.status}`);
        }

        const candidates = await response.json();
        const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);

        renderStats(totalVotes);
        renderPodium(candidates);
        renderCandidates(candidates, totalVotes, hasVoted);

        // Attach vote listeners
        document.querySelectorAll(".btn-vote").forEach((btn) => {
            btn.addEventListener("click", async (e) => {
                if (hasVoted) {
                    showError("You have already voted! Each voter gets one vote.");
                    return;
                }

                clearMessages();
                const candidateIndex = e.target.getAttribute("data-index");
                document.querySelectorAll(".btn-vote").forEach(b => b.disabled = true);

                try {
                    const voteRes = await fetch("/api/vote", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ candidateIndex }),
                    });
                    const result = await voteRes.json();

                    if (!voteRes.ok) {
                        const msg = result.error || "Failed to vote";
                        if (msg.toLowerCase().includes("already voted")) {
                            hasVoted = true;
                            showError("You have already voted! Each voter gets one vote.");
                        } else {
                            showError(msg);
                        }
                        document.querySelectorAll(".btn-vote").forEach(b => b.disabled = true);
                        return;
                    }

                    hasVoted = true;
                    launchConfetti();
                    showSuccess(result.txHash);
                    await loadCandidates();
                    document.querySelectorAll(".btn-vote").forEach(b => { b.disabled = true; b.textContent = "Voted"; });

                } catch (err) {
                    showError(err.message);
                    if (!hasVoted) document.querySelectorAll(".btn-vote").forEach(b => b.disabled = false);
                }
            });
        });

    } catch (error) {
        console.error("Error:", error);
        showError(error.message);
    }
}

// ── Boot

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("logout-btn").addEventListener("click", () => {
        fetch("/logout", { method: "POST" }).then(() => {
            window.location.href = "/login.html";
        });
    });

    loadCandidates();
});