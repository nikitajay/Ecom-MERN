require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./model/Product');

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  const docs = await Product.find({}).lean();
  const arrays = docs.filter(d => Array.isArray(d.imageUrl)).length;
  console.log(`Total products: ${docs.length}`);
  console.log(`Products with imageUrl as array: ${arrays}`);
  await mongoose.disconnect();
}

check().catch(err => { console.error(err); process.exit(1); });
