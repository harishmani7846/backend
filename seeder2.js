const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/product");
const User = require("./models/user");
const fs = require("fs");
const path = require("path");

dotenv.config();

mongoose.connect("mongodb+srv://harish78_45:harish1234@cluster0.d9mb9lb.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0");

const sourceImagesDir = path.join(__dirname, "../frontend/frontend/src/Assest/images");
const targetImagesDir = path.join(__dirname, "../frontend/frontend/public/images");

const importData = async () => {
  try {
    // 1. Copy Images
    if (!fs.existsSync(targetImagesDir)) {
      fs.mkdirSync(targetImagesDir, { recursive: true });
    }

    const files = fs.readdirSync(sourceImagesDir);
    const imageFiles = files.filter(f => f.endsWith('.png') || f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.webp'));
    
    console.log(`Found ${imageFiles.length} images to process.`);

    for (const file of imageFiles) {
      fs.copyFileSync(path.join(sourceImagesDir, file), path.join(targetImagesDir, file));
    }
    console.log("Images copied to public/images folder.");

    // 2. Prepare DB
    await Product.deleteMany();
    console.log("Deleted old products");

    let admin = await User.findOne({ email: 'admin@toyversa.com' });
    if (!admin) {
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

    // 3. Generate Products
    const CATEGORIES = ['Action Figures', 'Cars & Vehicles', 'Robots', 'Dolls', 'Dinosaurs', 'Building Blocks', 'Musical Toys', 'Outdoor & Sports'];
    const BRANDS = ['ToyVersa', 'SuperPlay', 'FunWorld', 'KidZone', 'PlayPro', 'MegaToys'];
    const AGE_GROUPS = ['0-2 years', '3-5 years', '6-8 years', '9-12 years', '12+ years'];

    const adjectives = ['Premium', 'Ultimate', 'Super', 'Classic', 'Mega', 'Pro', 'Deluxe', 'Magic', 'Speedy', 'Action'];
    
    const getBaseName = (filename) => {
      const base = filename.replace(/[0-9]+.*$/, '').replace(/\.[^/.]+$/, '').toLowerCase();
      const map = {
        'air': 'Airplane', 'ba': 'Bat', 'bas': 'Basketball', 'bu': 'Bus', 'car': 'Car',
        'bike': 'Bike', 'block': 'Building Blocks', 'blocks': 'Building Blocks', 
        'board': 'Board Game', 'bowling': 'Bowling Set', 'bugatti': 'Bugatti Car',
        'bus': 'City Bus', 'captain': 'Captain Action Figure', 'cash': 'Cash Register',
        'clay': 'Play Clay', 'col': 'Color Set', 'cr': 'Crane', 'crt': 'Crane Truck',
        'cube': 'Rubiks Cube', 'cycle': 'Bicycle', 'dino': 'Dinosaur', 'docset': 'Doctor Set',
        'doll': 'Doll', 'drum': 'Drum Kit', 'ele': 'Elephant', 'gun': 'Toy Blaster',
        'ham': 'Toy Hammer', 'hel': 'Helicopter', 'house': 'Doll House', 'hulk': 'Hulk Figure',
        'ironman': 'Ironman Figure', 'ki': 'Kids Playset', 'kid': 'Kids Playset', 'la': 'Laptop Toy',
        'lambo': 'Lambo Car', 'marvel': 'Marvel Hero', 'nija': 'Ninja Figure', 'panda': 'Panda Plush',
        'piano': 'Piano', 'pinao': 'Piano', 'pino': 'Piano', 'rab': 'Rabbit Plush', 'ro': 'Robot',
        'robo': 'Robot', 'robot': 'Robot', 'rockpaint': 'Rock Painting Set', 'set': 'Playset',
        'spider': 'Spider Figure', 'superman': 'Superman Figure', 'teddy': 'Teddy Bear',
        'to': 'Tool Set', 'tool': 'Tool Set', 'train': 'Train Set', 'truck': 'Truck',
        'waker': 'Baby Walker', 'xeo': 'Xeo Racer', 'yo': 'Yo-Yo', 'batman': 'Batman Figure',
        'beyblade': 'Beyblade', 'beauty': 'Beauty Set'
      };
      return map[base] || (base.charAt(0).toUpperCase() + base.slice(1) + ' Toy');
    };

    const newProducts = imageFiles.map((file, i) => {
      const baseName = getBaseName(file);
      const adj = adjectives[i % adjectives.length];
      const finalName = `${adj} ${baseName}`;
      
      return {
        name: finalName,
        description: `Experience the best with this ${finalName}. Built with high quality materials for long-lasting fun!`,
        price: Math.floor(Math.random() * (3000 - 500) + 500),
        category: CATEGORIES[i % CATEGORIES.length],
        brand: BRANDS[i % BRANDS.length],
        ageGroup: AGE_GROUPS[i % AGE_GROUPS.length],
        stock: Math.floor(Math.random() * 100) + 10,
        image: `/images/${file}`, // Path that will resolve on frontend
        rating: 4 + Math.random(),
        numReviews: Math.floor(Math.random() * 50) + 1,
        user: admin._id
      };
    });

    await Product.insertMany(newProducts);
    console.log(`Successfully imported ${newProducts.length} products!`);
    
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

importData();
