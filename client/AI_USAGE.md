# AI Tools and Prompts Used

## Tool
- Claude (Anthropic), used as a step-by-step coding guide throughout.

## How I used it
I had no earlier experience with the MERN stack, so I asked for the project in small steps, ran each piece myself, and pasted back any errors to fix them. I tested every part locally before moving on, and I can explain the code.

## Main prompts (summarised)

| Stage | What I asked | Result |
|---|---|---|
| Understanding | Explain the PRD in simple words, then shorter | Clear picture of rolls, remaining length and the 3 portals |
| Setup | Walk me through installing tools, MongoDB Atlas and a first Express server | Backend connected to Atlas |
| Data design | Design models for products, vendors, rolls and transactions | Product, Vendor, Roll, Transaction, Enquiry models |
| Core logic | Stock-in, cut, damage, adjust and history routes that block over-cutting | `routes/inventory.js` |
| Sample data | Seed script for 200 products, vendors, rolls and history | `seed.js` |
| Dashboard | Totals, inventory value, low-stock list, recent movements | `routes/dashboard.js` and Dashboard screen |
| Employee portal | Inventory, Add Stock, Cut Tape and History screens | React components |
| Admin portal | Product and vendor management | Products and Vendors screens |
| Landing page | B2B design with SEO tags, robots.txt and sitemap | Landing page and SEO files |
| Design | Pastel redesign inspired by the reference sites, using my screenshots | New landing page and portal theme |
| Deployment | API on Render, frontend on Vercel | Live links |
| SEO | Google Analytics and Search Console | Tracking and verification |
| Debugging | Fixed Windows script errors, wrong folders, git setup and a broken package.json by sharing the error text | Working project |

## What I did myself
- Created the accounts and database, and ran and tested every step.
- Tested the cutting rule with a normal cut and an oversized cut.
- Chose the colours, layout direction and landing page sections.
- Replaced placeholders with real links and fixed the mistakes I hit.

## What I learned
- The frontend only talks to the API, and the API enforces the rules.
- One roll is one database record, so its remaining length stays accurate.
- Environment variables keep secrets out of GitHub.