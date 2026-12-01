const express = require('express');
const Enquiry = require('../models/Enquiry');

const router = express.Router();

// POST /api/enquiries -> save a website enquiry
router.post('/', async (req, res) => {
  try {
    const { name, company, email, phone, message } = req.body;
    if (!name || !email || !message)
      return res.status(400).json({ message: 'Name, email and message are required' });
    if (!/^\S+@\S+\.\S+$/.test(email))
      return res.status(400).json({ message: 'Enter a valid email address' });
    await Enquiry.create({ name, company, email, phone, message });
    res.status(201).json({ message: 'Thank you! We will contact you shortly.' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/enquiries -> list enquiries (for the team)
router.get('/', async (req, res) => {
  try {
    res.json(await Enquiry.find().sort({ createdAt: -1 }).limit(200));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;