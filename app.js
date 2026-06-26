// App.js - Coordinates state management, user accounts, checkout logic, and fan art uploading

// Global App States
const AppState = {
    currentUser: null,
    users: [],
    fanArt: []
};

// Default Prepopulated Fan Art Templates
const DEFAULT_FANART = [
    {
        title: "Nether Portal Base",
        author: "CreepHunter99",
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Cdefs%3E%3ClinearGradient id='nether' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%234a0e4e'/%3E%3Cstop offset='50%25' stop-color='%231f0025'/%3E%3Cstop offset='100%25' stop-color='%238b0000'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23nether)'/%3E%3Crect x='130' y='60' width='140' height='180' fill='%23111' stroke='%23333' stroke-width='10'/%3E%3Crect x='150' y='80' width='100' height='140' fill='%239b59b6' fill-opacity='0.6'/%3E%3Ccircle cx='200' cy='150' r='30' fill='%238e44ad' fill-opacity='0.4'/%3E%3Ctext x='50%25' y='90%25' font-family='monospace' font-size='12' fill='%23aaa' text-anchor='middle'%3EPixel Art Render - Nether Portal Hub%3C/text%3E%3C/svg%3E"
    },
    {
        title: "Skyblock Island Sunset",
        author: "MinerSteve",
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Cdefs%3E%3ClinearGradient id='sunset' x1='0%25' y1='0%25' x2='0%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%23ff7e5f'/%3E%3Cstop offset='100%25' stop-color='%23feb47b'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23sunset)'/%3E%3Cpolygon points='150,220 250,220 280,180 120,180' fill='%238b5a2b'/%3E%3Cpolygon points='120,180 280,180 260,150 140,150' fill='%232ecc71'/%3E%3Crect x='190' y='90' width='20' height='60' fill='%235c3a1a'/%3E%3Ccircle cx='200' cy='80' r='25' fill='%2327ae60'/%3E%3Ctext x='50%25' y='90%25' font-family='monospace' font-size='12' fill='%23fff' text-anchor='middle'%3ESurvival Island Concept Art%3C/text%3E%3C/svg%3E"
    },
    {
        title: "Ender Dragon Battle",
        author: "DragonSlayer_3000",
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Cdefs%3E%3ClinearGradient id='end' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%230f0f1c'/%3E%3Cstop offset='100%25' stop-color='%23050508'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23end)'/%3E%3Cellipse cx='200' cy='150' rx='60' ry='20' fill='%239b59b6' fill-opacity='0.3'/%3E%3Cpath d='M 120 180 L 160 120 L 240 120 L 280 180 L 200 230 Z' fill='%23111'/%3E%3Cpolygon points='200,80 180,140 220,140' fill='%238e44ad'/%3E%3Ctext x='50%25' y='90%25' font-family='monospace' font-size='12' fill='%23aaa' text-anchor='middle'%3EDragons Lair Arena Sketch%3C/text%3E%3C/svg%3E"
    }
];

// Initialize application
window.addEventListener('DOMContentLoaded', () => {
    loadAccounts();
    loadFanArt();
    
    // Register Card Form Key formatting
    const cardInput = document.getElementById('cardNumber');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            let formatted = '';
            for (let i = 0; i < val.length; i++) {
                if (i > 0 && i % 4 === 0) formatted += ' ';
                formatted += val[i];
            }
            e.target.value = formatted;
        });
    }

    const expiryInput = document.getElementById('cardExpiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            if (val.length >= 2) {
                e.target.value = val.slice(0, 2) + '/' + val.slice(2, 4);
            } else {
                e.target.value = val;
            }
        });
    }
});

// Accounts state loader
function loadAccounts() {
    const savedUsers = localStorage.getItem('luna_users');
    if (savedUsers) {
        AppState.users = JSON.parse(savedUsers);
    }
    
    const loggedUser = localStorage.getItem('luna_current_user');
    if (loggedUser) {
        AppState.currentUser = JSON.parse(loggedUser);
        updateUserWidgetState(true);
        syncOwnedRanksStoreButtons();
    }
}

// Tab switcher logic
function switchTab(tabId) {
    // Nav Items toggling
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const targetNav = document.getElementById(`nav-${tabId}`);
    if (targetNav) targetNav.classList.add('active');

    // Tab contents toggling
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    const targetTab = document.getElementById(`tab-${tabId}`);
    if (targetTab) targetTab.classList.add('active');

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Auto-render profile tab on navigation
    if (tabId === 'profile') {
        renderProfileTab();
    }
}

// Modal open/close hooks
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
}

// Toggle between Login & Signup layouts
function toggleAuthModalState(state) {
    const loginView = document.getElementById('loginStateView');
    const signupView = document.getElementById('signupStateView');
    
    if (state === 'signup') {
        loginView.style.display = 'none';
        signupView.style.display = 'block';
    } else {
        loginView.style.display = 'block';
        signupView.style.display = 'none';
    }
}

// Copy Server IP
function copyIP() {
    const serverIP = "PLAY.LUNAESPORTS.COM";
    navigator.clipboard.writeText(serverIP).then(() => {
        showToast("Server IP copied to clipboard!", "success");
    }).catch(err => {
        showToast("Failed to copy IP automatically.", "error");
    });
}

// Toast notification module
function showToast(message, type = 'info') {
    const toast = document.getElementById('toastNotification');
    const toastMsg = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');
    
    if (!toast || !toastMsg || !toastIcon) return;
    
    toastMsg.innerText = message;
    toast.className = `toast ${type}`;
    
    // Choose icon
    if (type === 'success') {
        toastIcon.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--success-color)"></i>`;
    } else if (type === 'error') {
        toastIcon.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: var(--danger-color)"></i>`;
    } else {
        toastIcon.innerHTML = `<i class="fa-solid fa-circle-info" style="color: var(--primary-color)"></i>`;
    }
    
    toast.classList.add('active');
    
    // Auto hide after 3.5 seconds
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3500);
}

// Authentication Forms Handlers
function handleLoginSubmit(e) {
    e.preventDefault();
    
    const userVal = document.getElementById('loginUser').value.trim();
    const passVal = document.getElementById('loginPass').value;
    
    // Reset errors
    document.getElementById('loginUserError').innerText = "";
    document.getElementById('loginPassError').innerText = "";
    document.getElementById('loginUser').classList.remove('error-border');
    document.getElementById('loginPass').classList.remove('error-border');
    
    let valid = true;
    if (!userVal) {
        document.getElementById('loginUserError').innerText = "Username is required.";
        document.getElementById('loginUser').classList.add('error-border');
        valid = false;
    }
    if (!passVal) {
        document.getElementById('loginPassError').innerText = "Password is required.";
        document.getElementById('loginPass').classList.add('error-border');
        valid = false;
    }
    
    if (!valid) return;
    
    // Match credentials
    const user = AppState.users.find(u => u.username.toLowerCase() === userVal.toLowerCase());
    
    if (!user || user.password !== passVal) {
        showToast("Invalid username or password.", "error");
        return;
    }
    
    // Login successful
    AppState.currentUser = user;
    localStorage.setItem('luna_current_user', JSON.stringify(user));
    
    // Clear forms
    document.getElementById('loginForm').reset();
    closeModal('modalLogin');
    
    // Sync Widget
    updateUserWidgetState(true);
    syncOwnedRanksStoreButtons();
    showToast(`Welcome back, ${user.username}!`, "success");
}

function handleSignupSubmit(e) {
    e.preventDefault();
    
    const userVal = document.getElementById('signupUser').value.trim();
    const ignVal = document.getElementById('signupIGN').value.trim();
    const passVal = document.getElementById('signupPass').value;
    const confirmVal = document.getElementById('signupConfirmPass').value;
    
    // Reset errors
    document.querySelectorAll('#signupForm .form-error').forEach(err => err.innerText = "");
    document.querySelectorAll('#signupForm input').forEach(inp => inp.classList.remove('error-border'));
    
    let valid = true;
    
    if (!userVal) {
        document.getElementById('signupUserError').innerText = "Username is required.";
        document.getElementById('signupUser').classList.add('error-border');
        valid = false;
    } else if (userVal.length < 3) {
        document.getElementById('signupUserError').innerText = "Minimum 3 characters.";
        document.getElementById('signupUser').classList.add('error-border');
        valid = false;
    }
    
    if (!ignVal) {
        document.getElementById('signupIGNError').innerText = "In-game name is required.";
        document.getElementById('signupIGN').classList.add('error-border');
        valid = false;
    }
    
    if (!passVal) {
        document.getElementById('signupPassError').innerText = "Password is required.";
        document.getElementById('signupPass').classList.add('error-border');
        valid = false;
    } else if (passVal.length < 6) {
        document.getElementById('signupPassError').innerText = "Minimum 6 characters.";
        document.getElementById('signupPass').classList.add('error-border');
        valid = false;
    }
    
    if (passVal !== confirmVal) {
        document.getElementById('signupConfirmPassError').innerText = "Passwords do not match.";
        document.getElementById('signupConfirmPass').classList.add('error-border');
        valid = false;
    }
    
    // Duplicate check
    if (AppState.users.some(u => u.username.toLowerCase() === userVal.toLowerCase())) {
        document.getElementById('signupUserError').innerText = "Username already taken.";
        document.getElementById('signupUser').classList.add('error-border');
        valid = false;
    }
    
    if (!valid) return;
    
    // Create new player record
    const newUser = {
        username: userVal,
        ign: ignVal,
        password: passVal, // In production, hash passwords. For mockup client, plain text validation.
        rank: 'Player'
    };
    
    AppState.users.push(newUser);
    localStorage.setItem('luna_users', JSON.stringify(AppState.users));
    
    AppState.currentUser = newUser;
    localStorage.setItem('luna_current_user', JSON.stringify(newUser));
    
    // Reset Forms
    document.getElementById('signupForm').reset();
    closeModal('modalLogin');
    
    updateUserWidgetState(true);
    syncOwnedRanksStoreButtons();
    showToast(`Account registered. Welcome, ${newUser.username}!`, "success");
}

// Profile panel sync
function updateUserWidgetState(loggedIn) {
    const authBtn = document.getElementById('btnAuthShow');
    const profileCard = document.getElementById('userProfileCard');
    
    if (loggedIn && AppState.currentUser) {
        authBtn.style.display = 'none';
        profileCard.style.display = 'flex';
        
        document.getElementById('profileUsernameText').innerText = AppState.currentUser.username;
        document.getElementById('profileRankText').innerText = AppState.currentUser.rank;
        
        // Dynamic rank text coloring
        colorRankText(document.getElementById('profileRankText'), AppState.currentUser.rank);
        
        // Fetch skin avatar using public Minecraft skins API (fallback if request offline or fails)
        const ign = AppState.currentUser.ign;
        const avatarImg = document.getElementById('userAvatarImg');
        avatarImg.src = `https://mc-heads.net/avatar/${ign}/28`;
        avatarImg.onerror = () => {
            // Default Minecraft face svg if offline or API blocked
            avatarImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%23e0ac69'/%3E%3Crect x='1' y='1' width='6' height='4' fill='%236f4e37'/%3E%3Crect x='1' y='5' width='2' height='1' fill='%232c3e50'/%3E%3Crect x='5' y='5' width='2' height='1' fill='%232c3e50'/%3E%3C/svg%3E";
        };
    } else {
        authBtn.style.display = 'block';
        profileCard.style.display = 'none';
    }
}

function colorRankText(element, rank) {
    element.className = "profile-rank"; // reset
    if (rank === 'VIP') {
        element.style.color = 'var(--success-color)';
        element.style.textShadow = '0 0 5px var(--success-glow)';
    } else if (rank === 'VIP+') {
        element.style.color = 'var(--primary-color)';
        element.style.textShadow = '0 0 5px var(--primary-glow)';
    } else if (rank === 'LEGEND') {
        element.style.color = 'var(--warning-color)';
        element.style.textShadow = '0 0 5px var(--warning-glow)';
    } else if (rank === 'TITAN') {
        element.style.color = 'var(--danger-color)';
        element.style.textShadow = '0 0 5px var(--danger-glow)';
    } else {
        element.style.color = 'var(--text-secondary)';
        element.style.textShadow = 'none';
    }
}

// User Profile Details Dropdown Modal
function openProfileMenu() {
    if (!AppState.currentUser) return;
    
    document.getElementById('profileDetailedUsername').innerText = AppState.currentUser.username;
    document.getElementById('profileDetailedIGN').innerText = AppState.currentUser.ign;
    document.getElementById('profileDetailedRank').innerText = AppState.currentUser.rank;
    colorRankText(document.getElementById('profileDetailedRank'), AppState.currentUser.rank);
    
    const avatarImg = document.getElementById('profileDetailedAvatar');
    avatarImg.src = `https://mc-heads.net/avatar/${AppState.currentUser.ign}/80`;
    avatarImg.onerror = () => {
        avatarImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%23e0ac69'/%3E%3Crect x='1' y='1' width='6' height='4' fill='%236f4e37'/%3E%3Crect x='1' y='5' width='2' height='1' fill='%232c3e50'/%3E%3Crect x='5' y='5' width='2' height='1' fill='%232c3e50'/%3E%3C/svg%3E";
    };
    
    openModal('modalUserProfile');
}

// Log Out Handler
function handleLogout() {
    AppState.currentUser = null;
    localStorage.removeItem('luna_current_user');
    
    closeModal('modalUserProfile');
    updateUserWidgetState(false);
    syncOwnedRanksStoreButtons();
    showToast("Logged out successfully.", "info");
}

// Store & Checkout System
let pendingPurchaseRank = "";
let pendingPurchasePrice = 0.00;

function initiateCheckout(rankName, price) {
    // Check Authentication state
    if (!AppState.currentUser) {
        showToast("Please log in to purchase ranks!", "error");
        openModal('modalLogin');
        return;
    }
    
    pendingPurchaseRank = rankName;
    pendingPurchasePrice = price;
    
    document.getElementById('checkoutRankName').innerText = `${rankName} Rank`;
    document.getElementById('checkoutRankPrice').innerText = `$${price.toFixed(2)}`;
    
    // Clear forms, loader, and panel visibility states
    document.getElementById('checkoutForm').reset();
    document.getElementById('checkoutFormContent').style.display = "block";
    document.getElementById('checkoutLoader').style.display = "none";
    document.getElementById('checkoutSuccessPanel').style.display = "none";
    
    // Remove error borders
    document.querySelectorAll('#checkoutForm input').forEach(i => {
        i.classList.remove('error-border');
    });
    document.querySelectorAll('#checkoutForm .form-error').forEach(e => {
        e.innerText = "";
    });
    
    openModal('modalCheckout');
}

function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    const cardName = document.getElementById('cardName').value.trim();
    const cardNumber = document.getElementById('cardNumber').value.trim();
    const cardExpiry = document.getElementById('cardExpiry').value.trim();
    const cardCvv = document.getElementById('cardCvv').value.trim();
    
    // Validation
    document.querySelectorAll('#checkoutForm .form-error').forEach(e => e.innerText = "");
    document.querySelectorAll('#checkoutForm input').forEach(i => i.classList.remove('error-border'));
    
    let valid = true;
    
    if (!cardName) {
        document.getElementById('cardNameError').innerText = "Cardholder name is required.";
        document.getElementById('cardName').classList.add('error-border');
        valid = false;
    }
    
    // 16 digits validation
    const rawCardNum = cardNumber.replace(/\s/g, '');
    if (rawCardNum.length !== 16 || isNaN(rawCardNum)) {
        document.getElementById('cardNumberError').innerText = "Must be a 16-digit card number.";
        document.getElementById('cardNumber').classList.add('error-border');
        valid = false;
    }
    
    // Expiration MM/YY validation
    const expiryParts = cardExpiry.split('/');
    if (expiryParts.length !== 2 || expiryParts[0].length !== 2 || expiryParts[1].length !== 2) {
        document.getElementById('cardExpiryError').innerText = "Format MM/YY.";
        document.getElementById('cardExpiry').classList.add('error-border');
        valid = false;
    } else {
        const month = parseInt(expiryParts[0], 10);
        if (month < 1 || month > 12) {
            document.getElementById('cardExpiryError').innerText = "Invalid month.";
            document.getElementById('cardExpiry').classList.add('error-border');
            valid = false;
        }
    }
    
    if (cardCvv.length < 3 || cardCvv.length > 4 || isNaN(cardCvv)) {
        document.getElementById('cardCvvError').innerText = "3 or 4-digit CVV.";
        document.getElementById('cardCvv').classList.add('error-border');
        valid = false;
    }
    
    if (!valid) return;
    
    // Enter Loading State
    document.getElementById('checkoutFormContent').style.display = "none";
    document.getElementById('checkoutLoader').style.display = "flex";
    
    // Simulate SSL latency processing (2000ms delay)
    setTimeout(() => {
        // Upgrade user in local DB
        if (AppState.currentUser) {
            AppState.currentUser.rank = pendingPurchaseRank;
            
            // Save inside both session state and users array database
            localStorage.setItem('luna_current_user', JSON.stringify(AppState.currentUser));
            
            const dbIndex = AppState.users.findIndex(u => u.username.toLowerCase() === AppState.currentUser.username.toLowerCase());
            if (dbIndex !== -1) {
                AppState.users[dbIndex].rank = pendingPurchaseRank;
                localStorage.setItem('luna_users', JSON.stringify(AppState.users));
            }
            
            // Sync Displays
            updateUserWidgetState(true);
            syncOwnedRanksStoreButtons();
            
            // Play success level up tune
            playCheckoutFanfare();
            
            // Render success panel
            document.getElementById('checkoutLoader').style.display = "none";
            document.getElementById('checkoutSuccessPanel').style.display = "block";
            
            showToast(`Thank you for purchasing ${pendingPurchaseRank}!`, "success");
        }
    }, 2000);
}

function playCheckoutFanfare() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        // Level up chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(329.63, audioCtx.currentTime); // E4
        osc.frequency.setValueAtTime(392.00, audioCtx.currentTime + 0.12); // G4
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime + 0.24); // C5
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.36); // E5
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.48); // G5
        osc.frequency.setValueAtTime(1046.50, audioCtx.currentTime + 0.6); // C6
        
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
    } catch(e) {
        // audio context blocked
    }
}

// Store ranks page purchase sync
function syncOwnedRanksStoreButtons() {
    const ranks = ['VIP', 'VIP+', 'LEGEND', 'TITAN'];
    const ids = {
        'VIP': 'btn-buy-vip',
        'VIP+': 'btn-buy-vip-plus',
        'LEGEND': 'btn-buy-legend',
        'TITAN': 'btn-buy-titan'
    };
    
    // Rank hierarchy values
    const rankValues = { 'Player': 0, 'VIP': 1, 'VIP+': 2, 'LEGEND': 3, 'TITAN': 4 };
    const currentRank = AppState.currentUser ? AppState.currentUser.rank : 'Player';
    const currentVal = rankValues[currentRank];
    
    ranks.forEach(rank => {
        const btn = document.getElementById(ids[rank]);
        if (!btn) return;
        
        if (currentVal >= rankValues[rank]) {
            btn.innerText = "Owned";
            btn.disabled = true;
        } else {
            btn.innerText = "Buy Now";
            btn.disabled = false;
        }
    });
}

// Community Fan Art uploading & localStorage syncing
function loadFanArt() {
    const stored = localStorage.getItem('luna_fanart');
    if (stored) {
        AppState.fanArt = JSON.parse(stored);
    } else {
        AppState.fanArt = DEFAULT_FANART;
    }
    renderFanArtGallery();
}

function renderFanArtGallery() {
    const container = document.getElementById('fanArtGalleryContainer');
    if (!container) return;
    
    container.innerHTML = "";
    
    AppState.fanArt.forEach(art => {
        const card = document.createElement('div');
        card.className = "fanart-card";
        card.innerHTML = `
            <div class="fanart-img-wrapper">
                <img class="fanart-img" src="${art.image}" alt="${art.title}">
            </div>
            <div class="fanart-info">
                <div class="fanart-title">${art.title}</div>
                <div class="fanart-author">By ${art.author}</div>
            </div>
        `;
        container.appendChild(card);
    });
}

function triggerFileInput() {
    document.getElementById('fanartFileInput').click();
}

function handleFanArtUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // Limit dimensions / size
    if (file.size > 2 * 1024 * 1024) {
        showToast("File is too large! Limit is 2MB.", "error");
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(evt) {
        const base64Image = evt.target.result;
        
        const author = AppState.currentUser ? AppState.currentUser.username : "Anonymous Miner";
        const newArt = {
            title: file.name.split('.')[0].replace(/[-_]/g, ' '),
            author: author,
            image: base64Image
        };
        
        // Prepend to show immediately at top of list
        AppState.fanArt.unshift(newArt);
        
        // Save database
        localStorage.setItem('luna_fanart', JSON.stringify(AppState.fanArt));
        
        renderFanArtGallery();
        showToast("Fan Art uploaded successfully!", "success");
    };
    reader.readAsDataURL(file);
}

// Mock Download System
function triggerMockDownload(filename) {
    showToast(`Starting download: ${filename}`, "info");
    
    setTimeout(() => {
        // Create an invisible virtual anchor tag to download a mock configuration readme inside the file
        const element = document.createElement('a');
        const contentStr = `
========================================
LUNA ESPORTS - OFFICIAL NETWORK CLIENT
========================================
Configuration file for: ${filename}
Version: v1.4.2
Status: Verified Clean (2026 Release)
Website: lunaesports.qzz.io

This is a mock installer setup configuration for gaming testing.
Thank you for playing on Luna Esports!
========================================
        `;
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(contentStr));
        element.setAttribute('download', filename.replace('.exe', '.txt').replace('.zip', '_README.txt').replace('.mrpack', '_README.txt'));
        
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        
        showToast(`${filename} download started!`, "success");
    }, 1200);
}

// =============================================
// PROFILE TAB LOGIC
// =============================================

// Nav click: if logged in go straight to tab; if not, show a polished prompt
function openProfileTab() {
    switchTab('profile');
    if (AppState.currentUser) {
        renderProfileTab();
    }
}

// Redirect openProfileMenu (nav bar click) to open the full profile tab instead of a modal
function openProfileMenu() {
    openProfileTab();
}

// Master render: fills every dynamic element in the profile tab
function renderProfileTab() {
    if (!AppState.currentUser) {
        document.getElementById('profileGuestState').style.display = 'flex';
        document.getElementById('profileLoggedInState').style.display = 'none';
        return;
    }

    document.getElementById('profileGuestState').style.display = 'none';
    document.getElementById('profileLoggedInState').style.display = 'block';

    const u = AppState.currentUser;

    // ---- Hero Band ----
    const fullBodyImg = document.getElementById('profileFullBodySkin');
    fullBodyImg.src = `https://mc-heads.net/body/${u.ign}/120`;

    document.getElementById('profileDisplayName').innerText = u.username;
    document.getElementById('profileDisplayIGN').innerText = `IGN: ${u.ign}`;
    document.getElementById('profileJoinDate').innerText = u.joinDate || new Date().toISOString().split('T')[0];

    // Rank badge
    const badge = document.getElementById('profileBadgeLarge');
    badge.innerText = u.rank;
    badge.className = 'profile-rank-badge-large';
    const rankClassMap = { 'VIP': 'rank-vip', 'VIP+': 'rank-vip-plus', 'LEGEND': 'rank-legend', 'TITAN': 'rank-titan' };
    if (rankClassMap[u.rank]) badge.classList.add(rankClassMap[u.rank]);

    // ---- Stats ----
    const gameSave = JSON.parse(localStorage.getItem('luna_miner_save') || '{}');
    const inventory = gameSave.inventory || {};
    const coins = gameSave.coins || 0;
    const pickaxe = gameSave.pickaxe || 'wooden';

    document.getElementById('profileStatCoins').innerText = formatNumber(coins);
    document.getElementById('profileStatDiamonds').innerText = formatNumber(inventory.diamond || 0);
    document.getElementById('profileStatPickaxe').innerText = PICKAXES[pickaxe] ? PICKAXES[pickaxe].name.replace(' Pickaxe', '') : 'Wooden';

    // Fan art count (user uploads only — minus 3 defaults)
    const fanArtRaw = JSON.parse(localStorage.getItem('luna_fanart') || '[]');
    const userUploads = Math.max(0, fanArtRaw.length - 3);
    document.getElementById('profileStatFanArt').innerText = userUploads;

    // ---- Rank Detail Card ----
    renderRankDetailCard(u.rank);

    // ---- Inventory Card ----
    renderInventoryCard(inventory);
}

// Inventory slot emojis
const ORE_ICONS = {
    dirt: '🟫',
    stone: '🪨',
    coal: '🖤',
    iron: '⚙️',
    gold: '✨',
    redstone: '❤️',
    diamond: '💎',
    obsidian: '🌑'
};

function renderInventoryCard(inventory) {
    const grid = document.getElementById('profileInventoryGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const oreTypes = ['dirt', 'stone', 'coal', 'iron', 'gold', 'redstone', 'diamond', 'obsidian'];
    oreTypes.forEach(ore => {
        const count = inventory[ore] || 0;
        const slot = document.createElement('div');
        slot.className = 'inv-slot';
        slot.title = ore.charAt(0).toUpperCase() + ore.slice(1);
        slot.innerHTML = `
            <div class="inv-slot-icon">${ORE_ICONS[ore]}</div>
            <div class="inv-slot-count">${count > 0 ? formatNumber(count) : '0'}</div>
            <div class="inv-slot-name">${ore.charAt(0).toUpperCase() + ore.slice(1)}</div>
        `;
        if (count === 0) slot.style.opacity = '0.35';
        grid.appendChild(slot);
    });
}

// Rank perks data
const RANK_PERKS = {
    Player: [
        'Access to all public game modes',
        'Standard chat in lobbies',
        'Full survival and minigame access'
    ],
    VIP: [
        '[VIP] chat prefix with green glow',
        'Priority queue — skip the line',
        '3 active cosmetic particles',
        'Join full servers instantly',
        'Fly in lobbies (/fly)'
    ],
    'VIP+': [
        '[VIP+] chat prefix with blue glow',
        'Everything in VIP included',
        '10+ cosmetic particles & effects',
        'Custom lobby emote system',
        '1.5x Gold multiplier in lobbies'
    ],
    LEGEND: [
        '[LEGEND] gold animated prefix',
        'Everything in VIP+ included',
        'Full cosmetics: particles, pets, trails',
        'Dynamic entry sound on join',
        'Private sandbox server (/host)',
        '2.0x Gold multiplier in lobbies'
    ],
    TITAN: [
        '[TITAN] red animated prefix',
        'Everything in LEGEND included',
        'Fly in survival zones (/fly)',
        'Nicknaming rights (/nick)',
        'Direct developer access channel',
        '3.0x Gold multiplier in lobbies'
    ]
};

function renderRankDetailCard(rank) {
    const content = document.getElementById('profileRankDetailContent');
    if (!content) return;

    const perks = RANK_PERKS[rank] || RANK_PERKS.Player;
    const rankColors = { Player: '#a1a1aa', VIP: '#2ecc71', 'VIP+': '#00d2ff', LEGEND: '#f1c40f', TITAN: '#e74c3c' };
    const color = rankColors[rank] || '#a1a1aa';

    content.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 1.2rem; padding: 0.8rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 8px;">
            <i class="fa-solid fa-shield-halved" style="font-size: 1.5rem; color: ${color};"></i>
            <div>
                <div style="font-family: var(--font-heading); font-size: 0.75rem; color: ${color};">${rank}</div>
                <div style="font-size: 0.8rem; color: var(--text-secondary);">Active rank on lunaesports.qzz.io</div>
            </div>
        </div>
        <ul class="rank-perk-list">
            ${perks.map(p => `<li><i class="fa-solid fa-check"></i>${p}</li>`).join('')}
        </ul>
    `;
}

// Scroll helper for Settings button
function scrollToProfileSettings() {
    const el = document.getElementById('profileSettingsSection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Change Username ----
function handleChangeUsername() {
    const newVal = (document.getElementById('settingsNewUsername').value || '').trim();
    const errEl = document.getElementById('settingsUsernameError');
    errEl.innerText = '';
    document.getElementById('settingsNewUsername').classList.remove('error-border');

    if (!newVal) {
        errEl.innerText = 'New username is required.';
        document.getElementById('settingsNewUsername').classList.add('error-border');
        return;
    }
    if (newVal.length < 3) {
        errEl.innerText = 'Minimum 3 characters.';
        document.getElementById('settingsNewUsername').classList.add('error-border');
        return;
    }
    if (AppState.users.some(u => u.username.toLowerCase() === newVal.toLowerCase() && u.username !== AppState.currentUser.username)) {
        errEl.innerText = 'Username already taken.';
        document.getElementById('settingsNewUsername').classList.add('error-border');
        return;
    }

    // Apply change
    const idx = AppState.users.findIndex(u => u.username === AppState.currentUser.username);
    AppState.currentUser.username = newVal;
    if (idx !== -1) AppState.users[idx].username = newVal;

    localStorage.setItem('luna_current_user', JSON.stringify(AppState.currentUser));
    localStorage.setItem('luna_users', JSON.stringify(AppState.users));

    document.getElementById('settingsNewUsername').value = '';
    updateUserWidgetState(true);
    renderProfileTab();
    showToast('Username updated successfully!', 'success');
}

// ---- Change Password ----
function handleChangePassword() {
    const currentPass = document.getElementById('settingsCurrentPass').value;
    const newPass = document.getElementById('settingsNewPass').value;
    const currErrEl = document.getElementById('settingsCurrentPassError');
    const newErrEl = document.getElementById('settingsNewPassError');

    [currErrEl, newErrEl].forEach(el => el.innerText = '');
    document.getElementById('settingsCurrentPass').classList.remove('error-border');
    document.getElementById('settingsNewPass').classList.remove('error-border');

    if (!currentPass) {
        currErrEl.innerText = 'Current password is required.';
        document.getElementById('settingsCurrentPass').classList.add('error-border');
        return;
    }
    if (currentPass !== AppState.currentUser.password) {
        currErrEl.innerText = 'Incorrect current password.';
        document.getElementById('settingsCurrentPass').classList.add('error-border');
        return;
    }
    if (!newPass || newPass.length < 6) {
        newErrEl.innerText = 'New password must be at least 6 characters.';
        document.getElementById('settingsNewPass').classList.add('error-border');
        return;
    }

    // Apply change
    const idx = AppState.users.findIndex(u => u.username === AppState.currentUser.username);
    AppState.currentUser.password = newPass;
    if (idx !== -1) AppState.users[idx].password = newPass;

    localStorage.setItem('luna_current_user', JSON.stringify(AppState.currentUser));
    localStorage.setItem('luna_users', JSON.stringify(AppState.users));

    document.getElementById('settingsCurrentPass').value = '';
    document.getElementById('settingsNewPass').value = '';
    showToast('Password changed successfully!', 'success');
}

// ---- Delete Account ----
function handleDeleteAccount() {
    if (!AppState.currentUser) return;

    const confirmed = window.confirm(`⚠️ Permanently delete account "${AppState.currentUser.username}"?\n\nThis will erase your profile, rank, and all saved game data. This CANNOT be undone.`);
    if (!confirmed) return;

    // Remove from users DB
    AppState.users = AppState.users.filter(u => u.username !== AppState.currentUser.username);
    localStorage.setItem('luna_users', JSON.stringify(AppState.users));

    // Clear session
    AppState.currentUser = null;
    localStorage.removeItem('luna_current_user');
    localStorage.removeItem('luna_miner_save');

    updateUserWidgetState(false);
    syncOwnedRanksStoreButtons();
    switchTab('home');
    showToast('Account deleted. See you around!', 'info');
}

// Profile tab is auto-rendered on switchTab — see switchTab() above.
