# AI Usage: Motobond Industries Inventory System

This document records how AI was used to build this project.

## AI Tool

| Tool | Interface | Role |
|---|---|---|
| Claude (Anthropic) | Chat (claude.ai) | Step-by-step guide for setup, code, debugging and deployment |

I had no earlier experience with the MERN stack. I asked for the project in small steps, ran each piece myself, and pasted the errors I hit back into the chat to fix them. Nothing was moved forward until it worked on my machine.

## Phased Development

### Phase 1: Understanding the brief and setting up

**Prompts:** Explain the PRD in simple words, then shorter. Walk me through installing Node, Git, VS Code and MongoDB Atlas, and creating a first Express server.

**AI produced:** Project plan, folder structure, `server.js` with MongoDB connection, `.env` and `.gitignore` setup.

**What I did:** Installed the tools, created the Atlas cluster and database user, and fixed Windows problems (PowerShell script policy, Git not recognised, wrong folders, "bad auth" password error).

### Phase 2: Data models and core inventory logic

**Prompts:** Design models for products, vendors, rolls and transactions. Build stock-in, cut, damage, adjust and history routes that never allow cutting beyond the roll length.

**AI produced:**
- Mongoose models: `Product`, `Vendor`, `Roll`, `Transaction` (later `Enquiry`)
- `routes/inventory.js`: stock-in, cut (conditional atomic update), damage, adjust, history, inventory totals
- `routes/products.js`, `routes/vendors.js`, `routes/dashboard.js`
- `seed.js`: 200 products, 5 vendors, rolls and history

**What I did:** Tested a normal cut and an over-cut (blocked), and confirmed the remaining length changed on the same roll and the transaction appeared in history.

### Phase 3: Employee portal

**Prompts:** Build the inventory view with search and roll details, the add-stock form, the cut-tape form, and the history screen.

**AI produced:** React components `Inventory`, `AddStock`, `CutTape`, `History`, plus `api.js` (Axios setup) and routing.

**What I did:** Ran each screen against the live database, fixed mistakes in my copy-paste (wrong file, missing folders), and checked validation messages.

### Phase 4: Admin portal

**Prompts:** Add a dashboard, product management and vendor management with purchase history.

**AI produced:** `Dashboard`, `Products` and `Vendors` components, with add, edit and deactivate flows and low-stock alerts.

**What I did:** Added and edited a test product, tried a duplicate SKU (rejected), and checked dashboard totals after cuts.

### Phase 5: Landing page, design and SEO

**Prompts:** Build a professional B2B landing page. Redesign it in pastel colours inspired by the reference sites, using my own screenshots and descriptions of the layout and motion.

**AI produced:** `Landing.jsx`, `TapeDemo.jsx`, `ScrollWords.jsx`, `landing.css`, the portal theme in `index.css`, and the SEO files (`index.html` meta and Open Graph tags, `robots.txt`, `sitemap.xml`).

**What I did:** Chose the direction (pastel, PayPal-style layout, no custom cursor), replaced the placeholder URLs with my real Vercel address, and set up Google Analytics and Search Console myself.

### Phase 6: Deployment and documentation

**Prompts:** Deploy the API on Render and the frontend on Vercel. Write the README and this document.

**AI produced:** Deployment settings, `vercel.json`, the `start` script, the README and this file.

**What I did:** Created the Render and Vercel projects, set the environment variables, fixed a broken `package.json`, and corrected the README location and screenshots on GitHub.

## AI-Generated vs Human-Directed

| Area | Responsibility |
|---|---|
| Reading the brief and choosing what to build | Me |
| Design direction (colours, layout, what to keep or remove) | Me |
| Accounts, database, hosting and environment variables | Me |
| Code implementation | AI-generated, run and tested by me |
| Sample data content | AI-generated |
| SEO tags and files | AI-generated, real values set by me |
| Debugging | Shared: I reported the exact errors, AI suggested fixes |
| Testing | Me, by hand |

## Code Quality Notes

- Every part was run and checked before moving to the next.
- The cutting rule was tested manually: normal cut, over-cut, and a cut that leaves the remaining length on the same roll.
- No automated tests were written.
- The damage and adjust API routes were generated and exist in the code, but I have not built screens for them.

## What I Learned

- The frontend only talks to the API, and the API enforces the rules.
- One roll is one database record, so its remaining length stays accurate.
- Environment variables keep secrets such as the database password out of GitHub.