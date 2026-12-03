# Motobond Industries: Inventory Management System

A MERN stack inventory system for Motobond Industries, a supplier of adhesive tapes for automotive branding and stickering. Tape arrives in bulk rolls, employees cut lengths off them, and the leftover roll goes back on the shelf. This app tracks every roll individually, with its own unique ID and remaining length.

**Live site:** https://motobond-inventory.vercel.app
**API health check:** https://motobond-api.onrender.com/api/health

> The API runs on Render's free plan and sleeps when idle. The first request can take up to 50 seconds. If tables look empty at first, wait a minute and refresh.

## Screenshots

![Landing page](screenshots/landing.png)
![Admin dashboard](screenshots/dashboard.png)
![Inventory with roll details](screenshots/inventory.png)
![Cutting tape](screenshots/cut-tape.png)
![Stock history](screenshots/history.png)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 (Vite), React Router, Axios |
| Styling | Plain CSS |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB Atlas |
| SEO | Meta tags, Open Graph, sitemap.xml, robots.txt, Google Analytics, Search Console |
| Hosting | Vercel (frontend), Render (API) |

## Application Structure

| Section | URL | Description |
|---|---|---|
| Landing page | `/` | Company website: products, industries, capabilities, enquiry form |
| Employee portal | `/employee` | Inventory view, add stock, cut tape, stock history |
| Admin portal | `/admin` | Dashboard, product and vendor management, low-stock alerts, plus all employee functions |

No authentication is required. Both portals are open entry points, as the brief specified.

## Folder Structure

```
motobond-inventory/
├── client/                     React (Vite) frontend
│   ├── public/
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── components/         Inventory, AddStock, CutTape, History,
│   │   │                       Dashboard, Products, Vendors,
│   │   │                       TapeDemo, ScrollWords
│   │   ├── pages/              Landing, Employee, Admin
│   │   ├── api.js              Axios setup (reads VITE_API_URL)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css           Portal styles
│   │   └── landing.css         Landing page styles
│   ├── index.html              SEO tags, Analytics, Search Console
│   ├── vercel.json             Rewrites paths to index.html
│   └── package.json
├── server/                     Express API
│   ├── models/                 Product, Vendor, Roll, Transaction, Enquiry
│   ├── routes/                 products, vendors, inventory, dashboard, enquiries
│   ├── seed.js                 Sample data script
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── screenshots/
├── README.md
└── AI_USAGE.md
```

## Prerequisites

- Node.js (LTS) and npm
- Git
- A free MongoDB Atlas account (M0 cluster)

## Setup

### 1. Clone and install

```bash
git clone https://github.com/mridula0710/motobond-inventory.git
cd motobond-inventory

cd server
npm install

cd ../client
npm install
```

### 2. Environment variables

Create `server/.env` (a template is in `server/.env.example`):

| Where | Variable | Description |
|---|---|---|
| `server/.env` | `MONGO_URI` | Atlas connection string, ending with `/motobond` |
| `server/.env` | `PORT` | API port. Use 5000 locally (10000 on Render) |
| `client/.env` | `VITE_API_URL` | Optional locally. API address ending in `/api`. Defaults to `http://localhost:5000/api` |

Example `server/.env`:

```
MONGO_URI=your_mongodb_atlas_connection_string/motobond
PORT=5000
```

In Atlas, create a database user and add your IP address under Network Access. Never commit `.env`. It is listed in `.gitignore`.

### 3. Seed the database

```bash
cd server
npm run seed
```

This creates:

- 200 products (10 tape categories, 5 brands, 4 widths) with SKUs from `MB-1001`
- 5 vendors with contact details
- A few hundred rolls with unique codes (`R-0001`, `R-0002`...), some partly used and a few damaged
- Matching transaction history (received, cut, damaged)

About 12% of products get no stock on purpose, so the low-stock alerts have data.

The seed script **deletes all existing data first**. Do not run it on a database with real records.

### 4. Run in development

```bash
# Terminal 1: API (port 5000)
cd server
npm run dev

# Terminal 2: frontend (port 5173)
cd client
npm run dev
```

Look for `MongoDB connected` in the first terminal, then open `http://localhost:5173`.

### 5. Production build

```bash
cd client
npm run build     # outputs to client/dist
```

## Key Features

**Inventory**
- Search by name or SKU
- Roll count and total metres per product
- Original and remaining length for every roll, with a progress bar

**Stock receiving**
- Choose a product, vendor, number of rolls, length per roll, price and invoice
- One roll record is created for each roll received, each with its own unique code

**Tape cutting**
- Choose a product and a specific roll, then enter the length
- The remaining length is shown before confirming
- Cuts longer than the remaining length are blocked on the screen and on the server

**Stock history**
- Received, cut, adjustment and damaged entries
- Product, roll, length, before and after, date and time
- Filter by type

**Admin: products and vendors**
- Add, edit and deactivate products (name, SKU, category, brand, width, thickness, roll length, prices, minimum stock)
- Add, edit and deactivate vendors
- Vendor purchase history, including the products bought from each vendor

**Admin: dashboard**
- Total products, available rolls, total metres, inventory value
- Low-stock alerts and the ten most recent stock movements

**Landing page**
- Enquiry form that saves to the database
- Interactive tape-cutting demo, scroll animations, responsive layout

## Business Rules

1. Every roll has a unique code and its own remaining length.
2. A cut must be greater than 0 and no more than the roll's remaining length.
3. Cutting uses one conditional database update (`remainingLength >= cutLength`), so two simultaneous cuts cannot push a roll below zero.
4. A cut updates the same roll (100 m minus 35 m leaves 65 m) and saves a transaction with the length before and after.
5. A roll that reaches 0 m is marked `finished`.
6. Only rolls with status `available` count in totals, inventory value and low-stock checks. Damaged and finished rolls are excluded.
7. A product can come from several vendors, because the vendor is stored on each roll.
8. Low stock means a product's available metres are below its minimum stock level.
9. Inventory value is remaining metres times purchase price per metre, summed over available rolls.
10. Products and vendors are deactivated, never deleted, so history stays intact. Deactivated products do not appear in the stock and cut dropdowns.

## Data Model

```
Product ──< Roll ──< Transaction
Vendor  ──< Roll
Product ──< Transaction
Enquiry (standalone)
```

- **Product:** name, sku (unique), category, brand, width, thickness, standardRollLength, purchasePrice, sellingPrice, minStock, isActive
- **Vendor:** name, contactPerson, phone, email, address, isActive
- **Roll:** rollCode (unique), product, vendor, originalLength, remainingLength, purchasePrice, invoiceNumber, purchaseDate, status (`available`, `finished` or `damaged`)
- **Transaction:** type (`received`, `cut`, `adjustment` or `damaged`), product, roll, vendor, length, lengthBefore, lengthAfter, note, createdAt
- **Enquiry:** name, company, email, phone, message

## API Reference

Base URL: `https://motobond-api.onrender.com/api` (locally `http://localhost:5000/api`). Successful calls return the data as JSON. Errors return `{ "message": "..." }` with a 400, 404 or 500 status.

**Health**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Health check |

**Products**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products?search=` | List or search products |
| POST | `/products` | Create a product |
| PUT | `/products/:id` | Update a product |
| PATCH | `/products/:id/toggle` | Activate or deactivate |

**Vendors**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/vendors` | List vendors |
| POST | `/vendors` | Create a vendor |
| PUT | `/vendors/:id` | Update a vendor |
| GET | `/vendors/:id/purchases` | Rolls bought from a vendor |

**Inventory and stock operations**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/inventory?search=` | Products with roll count, total metres and low-stock flag |
| GET | `/inventory/products/:id/rolls` | Available rolls of a product |
| POST | `/inventory/stock-in` | Receive new rolls |
| POST | `/inventory/cut` | Cut tape from a roll |
| POST | `/inventory/damage` | Mark a roll damaged |
| POST | `/inventory/adjust` | Correct a roll's length |
| GET | `/inventory/history?type=&product=&limit=` | Transaction log |

**Dashboard and enquiries**

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Totals, inventory value, low-stock list, recent movements |
| POST | `/enquiries` | Submit a website enquiry |
| GET | `/enquiries` | List enquiries |

## SEO

- Page title, description, keywords and canonical link in `client/index.html`
- Open Graph and Twitter card tags
- `client/public/robots.txt` (blocks `/admin` and `/employee`) and `client/public/sitemap.xml`
- Google Analytics tag and Search Console verification file

## Deployment

### Database: MongoDB Atlas
1. Create a free M0 cluster and a database user.
2. Under Network Access, allow `0.0.0.0/0` so Render can connect.
3. Run `npm run seed` once with the Atlas connection string in `server/.env`.

### Backend: Render
1. Create a Web Service from the GitHub repository.
2. Root directory `server`, build command `npm install`, start command `npm start`.
3. Add `MONGO_URI` and `PORT` as environment variables.

### Frontend: Vercel
1. Import the repository.
2. Root directory `client`, framework Vite.
3. Add `VITE_API_URL` set to the Render address ending in `/api`.
4. `client/vercel.json` rewrites every path to `index.html`, so refreshing `/admin` or `/employee` does not give a 404.

## Known Limitations

- The damage and adjust routes exist in the API, but there are no screens for them yet.
- There are no automated tests. The cutting rule was tested by hand, including an over-cut attempt.
- The inventory and history tables are not paginated.
- Roll codes come from a document count, which could clash under heavy simultaneous use. A counter collection would be safer.
- All company, vendor and contact details in the sample data are made up.

## AI Usage

The AI tools and prompts used are listed in [AI_USAGE.md](AI_USAGE.md).

## License

Private. Motobond Industries.