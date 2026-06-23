require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./model/Product');

async function migrate() {
  await mongoose.connect(process.env.MONGO_URI);

  const docs = await Product.find().lean();
  let updated = 0;
  for (const doc of docs) {
    if (Array.isArray(doc.imageUrl)) {
      const first = doc.imageUrl[0] || '';
      await Product.updateOne({ _id: doc._id }, { $set: { imageUrl: first } });
      updated++;
    }
  }

  await mongoose.disconnect();
  console.log(`Migration complete. Updated ${updated} documents.`);
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
