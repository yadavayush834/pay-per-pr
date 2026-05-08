<div align="center">

# 💸 Pay-per-PR

### **Solana Bounty Board for Open-Source Pull Requests**

[![Built with Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![Anchor](https://img.shields.io/badge/Anchor-0.30-purple?style=flat-square)](https://www.anchor-lang.com)
[![Solana](https://img.shields.io/badge/Solana-Devnet-14F195?style=flat-square&logo=solana)](https://solana.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

**Fund GitHub issues with real SOL/USDC bounties. Developers claim rewards by shipping merged PRs.**

[Live Demo](#) · [Architecture](#architecture) · [Setup](#getting-started)

---

</div>

## 🎯 What is Pay-per-PR?

Pay-per-PR is a **developer bounty marketplace** that connects GitHub pull requests to Solana escrow payments. It solves two problems:

- **For maintainers:** Getting contributors to ship scoped issues is slow — payments are manual, disconnected from the dev workflow, and there's no escrow guarantee.
- **For developers:** Finding paid open-source work where the reward, scope, and payout path are clear *before* starting is nearly impossible.

Pay-per-PR bridges this gap with a single workflow:

```
Maintainer creates bounty → Funds locked in on-chain escrow → Developer claims & submits PR
→ PR gets merged → Oracle verifies → Funds released to developer's wallet
```

---

## ✨ Features

### Current MVP
- 🔗 **Solana Wallet Integration** — Connect via Phantom, Solflare, or any Solana wallet on devnet
- 📝 **Create Bounties** — Set reward amount, deadline, milestones, GitHub repo/issue link, and optional AI verification
- 🔍 **Explore Open Bounties** — Browse, filter, and discover paid open-source work
- ⚡ **Solana Actions/Blinks** — Share bounty claim links that work directly in Solana wallets and social feeds
- 📊 **Maintainer Dashboard** — Review claimed PRs, release funds, or reject submissions
- 🚀 **Boost Bounties** — Add extra funds to increase visibility and attract better developers
- 🏆 **Developer Achievements** — Track completed bounties and build public reputation
- 🎬 **Cinematic UI** — Full-screen video background, handwritten fonts (Caveat, Walter Turncoat), SVG animations, and game menu-inspired design

### On-Chain Program (Anchor/Rust)
- `initialize_bounty` — Create escrow with SPL token deposit via CPI
- `claim_bounty` — Developer claims with PR URL, state changes to `Claimed`
- `release_funds` — Maintainer or oracle releases escrow to developer
- `cancel_bounty` — Maintainer cancels and reclaims escrowed funds
- **PDA-based escrow** with deterministic seeds (`bounty`, `maintainer_pubkey`, `id`)
- **Oracle support** — Optional third-party verifier for automated PR verification

---

## 🏗 Architecture

```
pay-per-pr/
├── frontend/                    # Next.js 16 web application
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx         # Cinematic landing page with video background
│   │   │   ├── explore/         # Browse open bounties
│   │   │   ├── create/          # Create new bounty form
│   │   │   ├── dashboard/       # Maintainer review panel
│   │   │   ├── achievements/    # Developer reputation & stats
│   │   │   ├── about/           # Project info
│   │   │   └── api/
│   │   │       ├── bounties/    # CRUD API for bounty management
│   │   │       ├── actions/     # Solana Actions/Blinks endpoint
│   │   │       ├── ai/          # AI-assisted bounty descriptions
│   │   │       ├── github/      # GitHub API integration
│   │   │       ├── oracle/      # PR verification oracle
│   │   │       ├── webhooks/    # GitHub webhook receiver
│   │   │       └── mint-nft/    # Achievement NFT minting
│   │   ├── components/
│   │   │   └── AppProviders.tsx  # Wallet adapter + theme providers
│   │   └── lib/
│   │       └── bounty-store.ts  # Local JSON bounty persistence
│   ├── public/                  # Static assets (video bg, SVGs)
│   ├── data/                    # Local bounty JSON storage
│   └── package.json
│
├── program/                     # Solana Anchor smart contract
│   ├── src/
│   │   └── lib.rs               # Bounty escrow program (4 instructions)
│   └── Cargo.toml               # anchor-lang 0.30, anchor-spl 0.30
│
└── README.md
```

---

## 🔧 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 16, React 19, TypeScript | App framework, server components, API routes |
| **Styling** | Tailwind CSS 4, Google Fonts | Cinematic UI with custom handwritten typography |
| **Wallet** | `@solana/wallet-adapter-react` | Phantom, Solflare, and other Solana wallets |
| **Blockchain** | `@solana/web3.js`, `@coral-xyz/anchor` | Transaction construction, program interaction |
| **Smart Contract** | Anchor 0.30, Rust | On-chain bounty escrow with SPL token CPI |
| **Actions/Blinks** | `@solana/actions` | Shareable claim links for wallets and social feeds |
| **Icons** | Lucide React | Clean, consistent iconography |
| **AI** | OpenAI / Groq (optional) | AI-assisted bounty descriptions |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- **Solana CLI** (for program development) — [Install Guide](https://docs.solanalabs.com/cli/install)
- **Anchor CLI** (for smart contract) — [Install Guide](https://www.anchor-lang.com/docs/installation)
- **Rust** (for compiling the Anchor program) — [Install Guide](https://rustup.rs)
- A Solana wallet browser extension (e.g., [Phantom](https://phantom.app))

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/pay-per-pr.git
cd pay-per-pr
```

### 2. Set Up the Frontend

```bash
cd frontend
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional — raises GitHub API rate limits
GITHUB_TOKEN=

# Optional — enables AI bounty descriptions
OPENAI_API_KEY=
GROQ_API_KEY=
```

### 4. Run the Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see the cinematic landing page with the video background.

### 5. Build the Anchor Program (Optional)

```bash
cd ../program
anchor build
```

> **Note:** The frontend currently uses a local JSON store for bounty persistence. On-chain integration with the Anchor program is the next milestone.

---

## 📡 API Reference

### Bounties

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/bounties` | List all bounties |
| `POST` | `/api/bounties` | Create a new bounty |
| `GET` | `/api/bounties/[id]` | Get bounty by ID |
| `PATCH` | `/api/bounties/[id]` | Update bounty (boost, claim, release) |

### Solana Actions

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/actions/[id]` | Get Blink metadata for a bounty |
| `POST` | `/api/actions/[id]` | Execute claim action, returns transaction |

### Other

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai` | Generate AI-assisted bounty description |
| `POST` | `/api/oracle` | Verify PR merge status |
| `POST` | `/api/webhooks` | GitHub webhook receiver |
| `GET` | `/api/github` | Fetch GitHub repo/issue data |

---

## ⛓️ Smart Contract — Bounty Escrow

The Anchor program manages the full bounty lifecycle on-chain:

### State Machine

```
    ┌─────────┐
    │  OPEN   │◄──── initialize_bounty (maintainer deposits SPL tokens)
    └────┬────┘
         │
    claim_bounty (developer submits PR URL)
         │
    ┌────▼────┐
    │ CLAIMED │
    └────┬────┘
         │
    release_funds (maintainer or oracle approves)
         │
    ┌────▼──────┐
    │ COMPLETED │     Funds transferred to developer's token account
    └───────────┘

    At any point (Open or Claimed):
    cancel_bounty → CANCELLED → Funds returned to maintainer
```

### Account Structure

```rust
pub struct Bounty {
    pub id: u64,              // Unique bounty identifier
    pub maintainer: Pubkey,   // Bounty creator's wallet
    pub oracle: Option<Pubkey>, // Optional third-party verifier
    pub developer: Option<Pubkey>, // Claiming developer's wallet
    pub amount: u64,          // Escrowed token amount
    pub state: BountyState,   // Open | Claimed | Completed | Cancelled
    pub pr_url: String,       // GitHub PR URL from claimant
    pub bump: u8,             // PDA bump seed
}
```

### PDA Seeds

| Account | Seeds |
|---------|-------|
| Bounty PDA | `["bounty", maintainer_pubkey, id_bytes]` |
| Escrow Token Account | `["escrow", bounty_pda]` |

---

## 🗺️ Roadmap

| Phase | Timeline | Deliverables |
|-------|----------|-------------|
| **✅ MVP** | Completed | Local bounty CRUD, wallet integration, Blinks, Dashboard, cinematic UI |
| **🔨 On-Chain Integration** | May 2026 | Anchor devnet deployment, IDL import, CPI escrow, 15+ integration tests |
| **🔗 GitHub OAuth + Notifications** | June 2026 | GitHub identity linking, in-app alerts, email/Telegram webhooks |
| **🤖 PR Verification Oracle** | June 2026 | Serverless webhook listener, HMAC-SHA256 verification, auto fund release |
| **📊 Reputation + Analytics** | June 2026 | On-chain reputation PDA, leaderboard, analytics dashboard, multi-token support |
| **📱 API + Mobile PWA** | July 2026 | Solana Pay QR codes, public REST API, TypeScript SDK, mobile-first PWA |
| **🚀 Mainnet Launch** | July 2026 | Security audit, mainnet-beta deployment, multisig upgrade authority, CI/CD |

---

## 🛠 Development

### Commands

```bash
# Frontend
cd frontend
npm run dev          # Start dev server
npm run build        # Production build
npm run lint         # Run ESLint

# Anchor Program
cd program
anchor build         # Compile program
anchor test          # Run tests
anchor deploy        # Deploy to devnet
```

### TypeScript Verification

```bash
cd frontend
npx tsc --noEmit     # Type check without emitting
```

---

##  Built With Agentic Engineering

This project is built using a **multi-agent AI workflow**:

| Tool | Role | What It Does |
|------|------|-------------|
| **Codex** | Backend & On-Chain | Anchor program logic, API routes, integration tests, data models |
| **Cursor** | Frontend & UI | Next.js pages, React components, wallet UI, cinematic design, animations |
| **OpenCode** | Terminal & Deployments | `anchor build/deploy`, Solana CLI, debugging, CI/CD pipeline setup |



---

## 📜 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with ☕ and AI agents on Solana**

*Pay developers for the PRs that matter.*

</div>
