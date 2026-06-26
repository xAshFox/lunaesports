# 🌙 Luna Esports — Minecraft Community Website

A premium, fully-featured Minecraft community website with 3D graphics, authentication, rank shop with checkout, a mini-game, fan art gallery, downloads, and social links.

---

## 📁 File Structure

```
New folder/
├── index.html       ← Main HTML page (single-page application)
├── style.css        ← Premium dark UI stylesheet
├── app.js           ← Auth, tabs, store checkout, fan art logic
├── game.js          ← "Luna Miner" mini-game engine (Canvas 2D)
├── three-scene.js   ← 3D rotating Minecraft block (Three.js)
├── server.py        ← Local Python development server
└── README.md        ← This file
```

---

## 🚀 Running Locally

### Option 1: Just Double-Click (No Tools Needed)
Double-click `index.html` to open it directly in your browser.

> ⚠️ Note: Some browser features like clipboard copying may require a proper HTTP server (not `file://`). Use Option 2 for the full experience.

### Option 2: Python Server (Recommended)
If Python is installed on your machine:

```bash
# In your terminal, navigate to the project folder, then:
python server.py
```

Then open your browser and visit: **http://localhost:8000**

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎮 **3D Minecraft Block** | Interactive Three.js grass block on hero section. Hover to transform to Diamond! |
| 🔐 **Login & Register** | Full client-side auth with localStorage. Validates all fields. Persists sessions. |
| 🏆 **Rank Store** | VIP / VIP+ / LEGEND / TITAN. Requires login. Shows "Owned" after purchase. |
| 💳 **Checkout Simulation** | Credit card validation, 2-second processing animation, success confirmation. |
| ⛏️ **Luna Miner Game** | Click blocks to mine, sell ores for coins, buy pickaxe upgrades up to Netherite. |
| 🎨 **Fan Art Gallery** | Pre-loaded fan art + upload your own images (saved to localStorage). |
| 📥 **Downloads** | Launcher, Resource Pack, Modpack download buttons with mock file download. |
| 💬 **Discord & Socials** | Discord widget + YouTube, Twitter/X, Twitch link cards. |
| 🔔 **Toast Notifications** | Slide-in toast for copy IP, purchases, uploads, logins, and errors. |

---

## 🌐 Deploying to `lunaesports.qzz.io`

Since your domain `lunaesports.qzz.io` is registered through **qzz.io** (a free subdomain provider), here are your deployment options:

### Option A: GitHub Pages (FREE - Easiest)

1. Create a free account on [github.com](https://github.com)
2. Create a new repository called `luna-esports`
3. Upload all 6 files (`index.html`, `style.css`, `app.js`, `game.js`, `three-scene.js`, `server.py`) to the repository
4. Go to **Settings → Pages** → Set source to `main` branch, `/ (root)`
5. Your site will be live at `https://yourusername.github.io/luna-esports`
6. In your qzz.io control panel, set a **CNAME record**:
   - **Host:** `lunaesports`
   - **Value:** `yourusername.github.io`
7. Your site will be live at `https://lunaesports.qzz.io` within ~24h

### Option B: Netlify (FREE - Fastest)

1. Visit [netlify.com](https://netlify.com) and create a free account
2. Drag and drop your entire project folder onto the Netlify dashboard
3. Your site gets an auto-generated URL (e.g., `random-name.netlify.app`)
4. Go to **Site Settings → Domain Management → Add Custom Domain**
5. Enter `lunaesports.qzz.io`
6. In your qzz.io control panel, add a **CNAME record**:
   - **Host:** `lunaesports`
   - **Value:** `random-name.netlify.app`
7. Enable **HTTPS** in Netlify's domain settings

### Option C: Vercel (FREE)

1. Visit [vercel.com](https://vercel.com) and log in with GitHub
2. Import your GitHub repo or drag-drop the project
3. Vercel will detect it as a static site and deploy it instantly
4. Add `lunaesports.qzz.io` as a custom domain
5. Point your CNAME at Vercel as instructed

---

## 🛠️ Customizing

### Change Server IP
In `index.html`, search for:
```html
<span id="serverIpText">PLAY.LUNAESPORTS.COM</span>
```
And in `app.js`:
```javascript
const serverIP = "PLAY.LUNAESPORTS.COM";
```
Replace with your actual server IP.

### Change Discord Invite
In `index.html`, search for all `https://discord.gg/lunaesports` and replace with your invite link.

### Add Real Payment Processing
To process real payments, integrate **Stripe** or **PayPal**:
- [Stripe Checkout Docs](https://stripe.com/docs/checkout/quickstart)
- [PayPal Smart Buttons](https://developer.paypal.com/studio/checkout/standard/integrate)

Replace the `handleCheckoutSubmit()` function in `app.js` with a real Stripe/PayPal intent call.

### Add Real Authentication
To add real server-side login:
- Use **Supabase** (free): [supabase.com](https://supabase.com)
- Use **Firebase Auth** (free): [firebase.google.com](https://firebase.google.com)
- Use your own Node.js/Python backend API

---

## 📜 Tech Stack

| Technology | Usage |
|---|---|
| HTML5 | Page structure and semantic layout |
| CSS3 | Glassmorphism UI, animations, grid, variables |
| JavaScript (ES6+) | All logic, state management, game engine |
| Three.js | WebGL 3D block rendering |
| Canvas 2D API | Luna Miner game rendering |
| Web Audio API | Synthesized game sound effects |
| localStorage API | Session state, fan art, game saves |
| Google Fonts | Press Start 2P + Outfit typography |
| FontAwesome | Icons throughout the UI |

---

## ⚠️ Legal Notice

Luna Esports is a community fan project. It is **not affiliated with Mojang AB or Microsoft**. Minecraft is a trademark of Mojang AB.

---

*Built with ❤️ by Antigravity AI for Luna Esports Community · 2026*
