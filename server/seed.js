require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const Vendor = require('./models/Vendor');
const Roll = require('./models/Roll');
const Transaction = require('./models/Transaction');

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[rand(0, arr.length - 1)];
const round = (n) => Math.round(n * 100) / 100;
const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

// 10 categories x 5 brands x 4 widths = 200 products
const categories = [
  { name: 'Double-Sided Foam Tape', thickness: 1.0, price: 14 },
  { name: 'Acrylic Foam Tape', thickness: 1.1, price: 22 },
  { name: 'PE Foam Tape', thickness: 0.8, price: 11 },
  { name: 'VHB Bonding Tape', thickness: 1.2, price: 30 },
  { name: 'Masking Tape', thickness: 0.15, price: 4 },
  { name: 'Paint Masking Tape', thickness: 0.18, price: 6 },
  { name: 'Reflective Tape', thickness: 0.3, price: 18 },
  { name: 'Nameplate Adhesive Tape', thickness: 0.1, price: 9 },
  { name: 'Transfer Adhesive Tape', thickness: 0.05, price: 8 },
  { name: 'Protective Surface Film', thickness: 0.08, price: 7 },
];
const brands = ['3M', 'tesa', 'Nitto', 'Avery Dennison', 'Lintec'];
const widths = [12, 19, 25, 50];
const rollLengths = [25, 50, 100];

const vendorData = [
  { name: 'Apex Adhesives Pvt Ltd', contactPerson: 'Rahul Menon', phone: '9876500011', email: 'sales@apexadhesives.example', address: 'Chennai, Tamil Nadu' },
  { name: 'Sterling Tape Supplies', contactPerson: 'Anita Sharma', phone: '9876500022', email: 'orders@sterlingtape.example', address: 'Pune, Maharashtra' },
  { name: 'Bharat Industrial Traders', contactPerson: 'Karthik Raj', phone: '9876500033', email: 'info@bharatindustrial.example', address: 'Bengaluru, Karnataka' },
  { name: 'Zenith Bonding Solutions', contactPerson: 'Priya Nair', phone: '9876500044', email: 'contact@zenithbonding.example', address: 'Coimbatore, Tamil Nadu' },
  { name: 'Prime Converters', contactPerson: 'Suresh Iyer', phone: '9876500055', email: 'sales@primeconverters.example', address: 'Hosur, Tamil Nadu' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Clearing old data...');
  await Promise.all([
    Product.deleteMany({}),
    Vendor.deleteMany({}),
    Roll.deleteMany({}),
    Transaction.deleteMany({}),
  ]);

  const vendors = await Vendor.insertMany(vendorData);

  // ---- products ----
  const productDocs = [];
  let n = 1001;
  for (const cat of categories) {
    for (const brand of brands) {
      for (const width of widths) {
        const stdLen = pick(rollLengths);
        const purchase = round(cat.price * (width / 25 + 0.5) * (0.9 + Math.random() * 0.2));
        productDocs.push({
          name: brand + ' ' + cat.name + ' ' + width + 'mm',
          sku: 'MB-' + n++,
          category: cat.name,
          brand,
          width,
          thickness: cat.thickness,
          standardRollLength: stdLen,
          purchasePrice: purchase,
          sellingPrice: round(purchase * 1.35),
          minStock: stdLen * 2, // low-stock if under 2 rolls worth of metres
        });
      }
    }
  }
  const products = await Product.insertMany(productDocs);
  console.log(products.length + ' products created');

  // ---- rolls + transactions ----
  let rollNo = 1;
  const rollDocs = [];
  const txDocs = [];

  for (const p of products) {
    // ~12% of products get no stock, so low-stock alerts show up
    const rollCount = Math.random() < 0.12 ? 0 : rand(1, 4);
    for (let i = 0; i < rollCount; i++) {
      const vendor = pick(vendors);
      const bought = daysAgo(rand(10, 90));
      const original = p.standardRollLength;
      let remaining = original;
      let status = 'available';

      const cutTx = [];
      // some rolls were partly used
      if (Math.random() < 0.5) {
        const cut = round(original * (rand(10, 70) / 100));
        remaining = round(original - cut);
        cutTx.push({ cut, before: original, after: remaining });
      }
      // a few rolls are damaged
      if (Math.random() < 0.05) status = 'damaged';

      const rollId = new mongoose.Types.ObjectId();
      const rollCode = 'R-' + String(rollNo++).padStart(4, '0');

      rollDocs.push({
        _id: rollId,
        rollCode,
        product: p._id,
        vendor: vendor._id,
        originalLength: original,
        remainingLength: remaining,
        purchasePrice: p.purchasePrice,
        invoiceNumber: 'INV-' + rand(1000, 9999),
        purchaseDate: bought,
        status,
      });

      txDocs.push({
        type: 'received',
        product: p._id,
        roll: rollId,
        vendor: vendor._id,
        length: original,
        lengthBefore: 0,
        lengthAfter: original,
        note: 'Opening stock',
        createdAt: bought,
        updatedAt: bought,
      });
      cutTx.forEach((c) =>
        txDocs.push({
          type: 'cut',
          product: p._id,
          roll: rollId,
          length: c.cut,
          lengthBefore: c.before,
          lengthAfter: c.after,
          note: 'Cut for customer order',
          createdAt: daysAgo(rand(0, 9)),
          updatedAt: daysAgo(rand(0, 9)),
        })
      );
      if (status === 'damaged') {
        txDocs.push({
          type: 'damaged',
          product: p._id,
          roll: rollId,
          length: remaining,
          lengthBefore: remaining,
          lengthAfter: 0,
          note: 'Water damage',
          createdAt: daysAgo(rand(0, 5)),
          updatedAt: daysAgo(rand(0, 5)),
        });
      }
    }
  }

  await Roll.insertMany(rollDocs);
  await Transaction.insertMany(txDocs);
  console.log(rollDocs.length + ' rolls and ' + txDocs.length + ' transactions created');
  console.log('Done!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});