// Helper functions for showing messages
function showError(msg) {
	var box = document.getElementById("errorbox");
	box.textContent = msg;
	box.style.display = "block";
	document.getElementById("successbox").style.display = "none";
}

function showSuccess(msg) {
	var box = document.getElementById("successbox");
	box.textContent = msg;
	box.style.display = "block";
	document.getElementById("errorbox").style.display = "none";
}

function clearMessages() {
	document.getElementById("errorbox").style.display = "none";
	document.getElementById("successbox").style.display = "none";
}

document.getElementById("logout-btn").addEventListener("click", function () {
	fetch("http://localhost/logout", { method: "POST" }).then(() => {
		window.location.href = "/login.html";
	});
});

let voterData = {};

// Fetch and display candidates
document.addEventListener("DOMContentLoaded", async () => {
	try {
		const response = await fetch("/api/candidates");
		if (!response.ok) {
			if (response.status === 403) window.location.href = "/login.html";
			const { error } = await response.json();
			throw new Error(error || `HTTP error! status: ${response.status}`);
		}

		const candidates = await response.json();
		const candidatesList = document.getElementById("candidates-list");
		candidatesList.innerHTML = ""; // Clear current content

		if (candidates.length === 0) {
			candidatesList.innerHTML =
				"<p>No candidates available at the moment.</p>";
			return;
		}

		candidates.forEach((candidate, index) => {
			const candidateElement = document.createElement("div");
			candidateElement.className =
				"list-group-item d-flex justify-content-between align-items-center";
			candidateElement.innerHTML = `
                <span>Candidate name: ${candidate.name}</span>
								<span>Vote count: ${candidate.voteCount}</span>
                <button class="btn btn-success btn-sm btn-vote" data-index="${index}">Vote</button>
            `;
			candidatesList.appendChild(candidateElement);
		});
		// Add event listeners to all dynamically created Vote buttons
		document.querySelectorAll(".btn-vote").forEach((btn) => {
			btn.addEventListener("click", async (e) => {
				clearMessages();
				const candidateIndex = e.target.getAttribute("data-index");
				try {
					const voteRes = await fetch("/api/vote", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ candidateIndex }),
					});
					const result = await voteRes.json();

					if (!voteRes.ok) throw new Error(result.error || "Failed to vote");
					showSuccess("Vote cast successfully! TxHash: " + result.txHash);
				} catch (err) {
					showError(err.message);
				}
			});
		});
	} catch (error) {
		console.error("Error fetching candidates:", error);
		showError(error.message);
	}
});

//Logout button
document.getElementById("logout-btn").addEventListener("click", function () {
	clearMessages();
	sessionStorage.removeItem("voter_id");
	document.getElementById("login-section").style.display = "block";
	document.getElementById("logout-section").style.display = "none";
});
