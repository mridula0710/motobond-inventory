require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

require('./models/Product');
require('./models/Vendor');

require('./models/Roll');
require('./models/Transaction');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/products', require('./routes/products'));
app.use('/api/vendors', require('./routes/vendors'));
app.use('/api/inventory', require('./routes/inventory'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/enquiries', require('./routes/enquiries'));



app.get('/api/health', (req, res) => {
  res.json({ status: 'Motobond API running' });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () =>
      console.log('Server on port ' + process.env.PORT)
    );
  })
  .catch((err) => console.error('DB connection failed:', err.message));