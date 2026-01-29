// ========== VARIABLES ==========
let currentUser = null;
let expenses = [];

// ========== LOGIN / SIGNUP ==========
let allUsers = {};

function loadUsers() {
    let data = localStorage.getItem('users');
    if (data) {
        allUsers = JSON.parse(data);
    }
}

function saveUsers() {
    localStorage.setItem('users', JSON.stringify(allUsers));
}

function userExists(name) {
    return allUsers[name] !== undefined;
}

function createUser(name, password) {
    allUsers[name] = {
        password: password,
        expenses: [],
        budget: 1000
    };
    saveUsers();
}

function checkPassword(name, password) {
    if (userExists(name)) {
        return allUsers[name].password === password;
    }
    return false;
}

function loginUser(name, password) {
    if (checkPassword(name, password)) {
        currentUser = name;
        expenses = allUsers[name].expenses;
        let budgetEl = document.getElementById('budget');
        budgetEl.value = allUsers[name].budget;
        localStorage.setItem('currentUser', name);
        return true;
    }
    return false;
}

function signupUser(name, password) {
    if (userExists(name)) {
        return false;
    }
    createUser(name, password);
    currentUser = name;
    expenses = [];
    let budgetEl = document.getElementById('budget');
    budgetEl.value = 1000;
    localStorage.setItem('currentUser', name);
    return true;
}

function logoutUser() {
    currentUser = null;
    expenses = [];
    localStorage.removeItem('currentUser');
}

function saveExpenses() {
    allUsers[currentUser].expenses = expenses;
    allUsers[currentUser].budget = parseFloat(document.getElementById('budget').value);
    saveUsers();
}

// ========== SHOW / HIDE VIEWS ==========
function showLoginView() {
    document.getElementById('login-view').style.display = 'block';
    document.getElementById('app-view').style.display = 'none';
    document.getElementById('delete-view').style.display = 'none';
    showLoginForm();
}

function showSignupView() {
    document.getElementById('login-view').style.display = 'block';
    document.getElementById('app-view').style.display = 'none';
    document.getElementById('delete-view').style.display = 'none';
    showSignupForm();
}

function showAppView() {
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('app-view').style.display = 'block';
    document.getElementById('delete-view').style.display = 'none';
    document.getElementById('user-name').innerText = currentUser;
    setupDeleteAccountButton();
    setupDeleteAccount();
}

// ========== TOGGLE LOGIN/SIGNUP ==========
function showLoginForm() {
    document.getElementById('login-container').style.display = 'block';
    document.getElementById('signup-container').style.display = 'none';
    document.getElementById('show-login').classList.add('active');
    document.getElementById('show-signup').classList.remove('active');
}

function showSignupForm() {
    document.getElementById('login-container').style.display = 'none';
    document.getElementById('signup-container').style.display = 'block';
    document.getElementById('show-signup').classList.add('active');
    document.getElementById('show-login').classList.remove('active');
}

document.getElementById('show-login').addEventListener('click', showLoginForm);
document.getElementById('show-signup').addEventListener('click', showSignupForm);

// ========== DELETE USER INTERFACE ==========
function showDeleteView() {
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('app-view').style.display = 'none';
    document.getElementById('delete-view').style.display = 'block';
    document.getElementById('delete-password').value = '';
    document.getElementById('delete-error').innerText = '';
}

function setupDeleteAccountButton() {
    document.getElementById('go-delete-btn').addEventListener('click', showDeleteView);
    document.getElementById('cancel-delete-btn').addEventListener('click', showAppView);
}

function setupDeleteAccount() {
    document.getElementById('delete-account-btn').addEventListener('click', function() {
        let password = document.getElementById('delete-password').value;
        let errorEl = document.getElementById('delete-error');
        
        if (!password) {
            errorEl.innerText = 'Please enter your password';
            return;
        }
        
        if (!checkPassword(currentUser, password)) {
            errorEl.innerText = 'Wrong password';
            document.getElementById('delete-password').value = '';
            return;
        }
        
        if (confirm('Are you sure you want to delete your account? This cannot be undone.')) {
            delete allUsers[currentUser];
            saveUsers();
            logoutUser();
            showSignupView();
            alert('Account deleted');
        }
    });
}

// ========== LOGIN FORM ==========
document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    let name = document.getElementById('login-name').value;
    let password = document.getElementById('login-password').value;
    
    if (loginUser(name, password)) {
        showAppView();
        showExpenses();
        document.getElementById('login-name').value = '';
        document.getElementById('login-password').value = '';
        document.getElementById('login-error').innerText = '';
    } else {
        document.getElementById('login-error').innerText = 'Wrong name or password';
    }
});

// ========== SIGNUP FORM ==========
document.getElementById('signup-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    let name = document.getElementById('signup-name').value;
    let password = document.getElementById('signup-password').value;
    let confirm = document.getElementById('signup-password-confirm').value;
    
    if (password !== confirm) {
        document.getElementById('signup-error').innerText = 'Passwords do not match';
        return;
    }
    
    if (signupUser(name, password)) {
        showAppView();
        showExpenses();
        document.getElementById('signup-name').value = '';
        document.getElementById('signup-password').value = '';
        document.getElementById('signup-password-confirm').value = '';
        document.getElementById('signup-error').innerText = '';
    } else {
        alert('Username already exists');
        document.getElementById('signup-error').innerText = 'User already exists';
    }
});

// ========== LOGOUT BUTTON ==========
document.getElementById('logout-btn').addEventListener('click', function() {
    logoutUser();
    showLoginView();
});

// ========== ADD EXPENSE ==========
document.getElementById('expense-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    let name = document.getElementById('expense-name').value;
    let amount = document.getElementById('expense-amount').value;
    let category = document.getElementById('expense-category').value;
    
    let expense = {
        name: name,
        amount: amount,
        category: category
    };
    
    expenses.push(expense);
    saveExpenses();
    
    document.getElementById('expense-name').value = '';
    document.getElementById('expense-amount').value = '';
    
    showExpenses();
});

// ========== DELETE EXPENSE ==========
function deleteExpense(index) {
    if (confirm('Delete this expense?')) {
        expenses.splice(index, 1);
        saveExpenses();
        showExpenses();
    }
}

// ========== DISPLAY EXPENSES ==========
function showExpenses() {
    let list = document.getElementById('expense-list');
    list.innerHTML = '';
    
    let total = 0;
    
    for (let i = 0; i < expenses.length; i++) {
        let expense = expenses[i];
        let amount = parseFloat(expense.amount);
        total = total + amount;
        
        let li = document.createElement('li');
        li.innerHTML = expense.name + ' (' + expense.category + ') - ₹' + expense.amount + ' <button onclick="deleteExpense(' + i + ')">Delete</button>';
        list.appendChild(li);
    }
    
    document.getElementById('total-spent').innerText = '₹' + total.toFixed(2);
    
    let budget = parseFloat(document.getElementById('budget').value);
    let percent = Math.round((total / budget) * 100);
    document.getElementById('budget-percent').innerText = percent + '%';
}

// ========== BUDGET CHANGE ==========
document.getElementById('budget').addEventListener('change', function() {
    saveExpenses();
    showExpenses();
});

// ========== START APP ==========
loadUsers();

let savedUser = localStorage.getItem('currentUser');
if (savedUser && userExists(savedUser)) {
    currentUser = savedUser;
    expenses = allUsers[currentUser].expenses;
    let budgetEl = document.getElementById('budget');
    budgetEl.value = allUsers[currentUser].budget;
    showAppView();
    showExpenses();
    setupDeleteAccount();
} else {
    showLoginView();
}