const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./model/User');
const Product = require('./model/Product');
const Order = require('./model/order');

dotenv.config();

const seed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI must be defined in .env');
    }

    await connectDB();

    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const users = [
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: bcrypt.hashSync('Admin@123', 10),
        role: 'admin',
        verified: true,
      },
      {
        name: 'Regular User',
        email: 'user@example.com',
        password: bcrypt.hashSync('User@123', 10),
        role: 'user',
        verified: true,
      },
    ];

    const createdUsers = await User.insertMany(users);

    const products = [
      {
        name: 'Running Shoes',
        description: 'Lightweight running shoes for daily workouts.',
        price: 2499,
        category: 'Footwear',
        stock: 20,
        imageUrl: 'https://example.com/images/shoes1.jpg',
      },
      {
        name: 'Wireless Earbuds',
        description: 'Noise cancelling true wireless earbuds.',
        price: 3499,
        category: 'Electronics',
        stock: 15,
        imageUrl: 'https://example.com/images/earbuds1.jpg',
      },
      {
        name: 'Graphic T-Shirt',
        description: 'Comfortable cotton graphic tee.',
        price: 799,
        category: 'Apparel',
        stock: 40,
        imageUrl: 'https://example.com/images/tshirt1.jpg',
      },
      {
        name: 'Denim Jacket',
        description: 'Classic denim jacket for all seasons.',
        price: 2999,
        category: 'Apparel',
        stock: 10,
        imageUrl: 'https://example.com/images/jacket1.jpg',
      },
      {
        name: 'Smart Watch',
        description: 'Fitness tracking smart watch with heart rate monitor.',
        price: 4999,
        category: 'Electronics',
        stock: 8,
        imageUrl: 'https://example.com/images/watch1.jpg',
      },
    ];

    const createdProducts = await Product.insertMany(products);

    const orders = [
      {
        user: createdUsers[1]._id,
        items: [
          {
            productId: createdProducts[0]._id,
            quantity: 2,
            price: createdProducts[0].price,
          },
          {
            productId: createdProducts[2]._id,
            quantity: 1,
            price: createdProducts[2].price,
          },
        ],
        totalAmount: createdProducts[0].price * 2 + createdProducts[2].price,
        address: {
          fullName: 'Regular User',
          street: '123 Main Street',
          city: 'Mumbai',
          postalCode: '400001',
          country: 'India',
        },
        paymentId: 'PAYMENT12345',
        status: 'paid',
      },
      {
        user: createdUsers[1]._id,
        items: [
          {
            productId: createdProducts[1]._id,
            quantity: 1,
            price: createdProducts[1].price,
          },
        ],
        totalAmount: createdProducts[1].price,
        address: {
          fullName: 'Regular User',
          street: '123 Main Street',
          city: 'Mumbai',
          postalCode: '400001',
          country: 'India',
        },
        status: 'pending',
      },
    ];

    await Order.insertMany(orders);

    console.log('Seed data inserted successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seed();
