const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/product");
const User = require("./models/user");

dotenv.config();

mongoose.connect(process.env.MONGO_URI || "mongodb+srv://harish78_45:harish1234@cluster0.d9mb9lb.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0");

const seedProducts = [
  {
    name: 'Robot Alpha',
    description: 'High-quality Robot Alpha — built to bring joy and fun for kids of all ages.',
    price: 1999,
    category: 'Robots',
    brand: 'SuperPlay',
    ageGroup: '6-8 years',
    stock: 50,
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80',
    rating: 4.5,
    numReviews: 10
  },
  {
    name: 'Dino World Set',
    description: 'Interactive dinosaur set with realistic sounds.',
    price: 1499,
    category: 'Dinosaurs',
    brand: 'FunWorld',
    ageGroup: '3-5 years',
    stock: 30,
    image: 'https://images.unsplash.com/photo-1599623560574-39d485900c95?w=800&q=80',
    rating: 4,
    numReviews: 5
  },
  {
    name: 'Classic RC Car',
    description: 'High-speed remote control car for endless outdoor fun.',
    price: 2499,
    category: 'Cars & Vehicles',
    brand: 'PlayPro',
    ageGroup: '9-12 years',
    stock: 20,
    image: 'https://images.unsplash.com/photo-1580193769210-b8d1c049a7d9?w=800&q=80',
    rating: 5,
    numReviews: 15
  }
];

const importData = async () => {
  try {
    await Product.deleteMany();
    console.log("Deleted old products");

    // We need an admin user to assign as the creator of these products
    let admin = await User.findOne({ email: 'admin@toyversa.com' });
    
    if (!admin) {
      console.log("No admin found. Creating default admin user...");
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      admin = await User.create({
        name: 'Admin User',
        email: 'admin@toyversa.com',
        password: hashedPassword,
        phone: '9999999999',
        role: 'admin'
      });
    }

    const sampleProducts = seedProducts.map(p => {
      return { ...p, user: admin._id }
    });

    await Product.insertMany(sampleProducts);

    console.log("Data Imported!");
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();
