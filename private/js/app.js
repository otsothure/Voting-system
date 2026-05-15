// Helper functions for showing messages

function showError(msg) {
    var box = document.getElementById('errorbox');
    box.textContent = msg;
    box.style.display = 'block';
    document.getElementById('successbox').style.display = 'none';
}

function showSuccess(msg) {
    var box = document.getElementById('successbox');
    box.textContent = msg;
    box.style.display = 'block';
    document.getElementById('errorbox').style.display = 'none';
}

function clearMessages() {
    document.getElementById('errorbox').style.display = 'none';
    document.getElementById('successbox').style.display = 'none';
}


document.getElementById('logout-btn').addEventListener('click', function () {
    fetch('http://localhost/logout', { method: 'POST' })
        .then(() => {
            window.location.href = '/login.html';
        });
});

//Canidate fetching from the blockchain here?


//Logout button
document.getElementById('logout-btn').addEventListener('click', function () {
    clearMessages();
    sessionStorage.removeItem('voter_id');
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('logout-section').style.display = 'none'
})
