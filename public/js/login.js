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


//Choose login
document.getElementById('login-route').addEventListener('click', function () {
    clearMessages();
    document.getElementById('menu-section').style.display = 'none';
    document.getElementById('login-section').style.display = 'block';
})

//login section back
document.getElementById('login-back').addEventListener('click', function () {
    clearMessages();
    document.getElementById('login-voter_id').value = '';
    document.getElementById('password').value = '';
    document.getElementById('menu-section').style.display = 'block';
    document.getElementById('login-section').style.display = 'none';    
})

//Choose create password
document.getElementById('create-password-route').addEventListener('click', function () {
    clearMessages();
    document.getElementById('menu-section').style.display = 'none';
    document.getElementById('password-section').style.display = 'block';
})

//password section back
document.getElementById('password-back').addEventListener('click', function () {
    clearMessages();
    document.getElementById('create-voter_id').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('menu-section').style.display = 'block';
    document.getElementById('password-section').style.display = 'none';
})

// Login button
document.getElementById('login-btn').addEventListener('click', function () {
    clearMessages();
    var voterId = document.getElementById('login-voter_id').value.trim();
    var passWord = document.getElementById('password').value.trim();
    
    document.getElementById('login-voter_id').value = '';
    document.getElementById('password').value = '';

    if (!voterId) {
        showError('Please enter your Voter ID.');
        return;
    }

    if (!passWord){
        showError('Please enter your password.');
        return;
    }

    fetch('http://localhost/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voter_id: voterId, password: passWord })
    })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.success) {
                sessionStorage.setItem('voter_id', voterId);
                window.location.href = '/app.html';

            } else {
                showError(data.error || 'Invalid Voter ID.');
            }
        })
        .catch(function () {
            showError('Server error. Please try again.');
        });
});

//validate new password
function validatePassword(password) {
    const errors = [];

    if (password.length < 8) errors.push("At least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("At least one capital letter");
    if (!/[0-9]/.test(password)) errors.push("At least one number");

    return errors;
}

//Create password button
document.getElementById('create-password-btn').addEventListener('click', function () {
    clearMessages();
    var voterId = document.getElementById('create-voter_id').value.trim();
    var newPassword = document.getElementById('new-password').value.trim();
    
    document.getElementById('create-voter_id').value = '';
    document.getElementById('new-password').value = '';

    if (!voterId) {
        showError('Please enter your Voter ID.');
        return;
    }
    
    if (!newPassword) {
        showError('Please enter your new password.');
        return
    }
    isValidPassword = validatePassword(newPassword);
    if (isValidPassword.length != 0) {
        showError('Please enter a valid password.');
        return;
    }

    //check if user already has a password
    fetch('http://localhost/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            voter_id: voterId,
            new_password: newPassword
        })
    })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.success) {
                fetch('http://localhost/set-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        voter_id: voterId,
                        new_password: newPassword
                    })
                })
                    .then(function (res) { 
                       
                        return res.json(); })
                    .then(function (data) {
                       
                        if (data.success) {
                            
                            document.getElementById('login-section').style.display = 'block';
                            document.getElementById('password-section').style.display = 'none'
                            showSuccess('Password created successfully. Login in using it.');

                        } else {
                            showError(data.error || 'Invalid Voter ID.');
                        }
                    })
                    .catch(function () {
                        
                        showError('Server error1. Please try again.');
                    });

            } else {
                showError(data.error || 'You already have a password. Please login using it.');
            }
        })
        .catch(function () {
            showError('Server error2. Please try again.');
        });
})
