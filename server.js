const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

// 1. MIDDLEWARES (CRITICAL: This must be placed ABOVE the routes!)
app.use(cors());
app.use(express.json()); // This reads the JSON data sent by your fetch request
app.use(express.urlencoded({ extended: true })); 

// 2. DATABASE CONNECTION
mongoose.connect(
  "mongodb+srv://harish78_45:harish1234@cluster0.d9mb9lb.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0"
)
.then(() => console.log("✅ MongoDB Connected Successfully"))
.catch((err) => console.error("❌ MongoDB Connection Error:", err));

// 3. ROUTES (CRITICAL: Must be declared AFTER the body parsers)
const userRoutes = require("./router/userouter");
const productRoutes = require("./router/productrouter");
const orderRoutes = require("./router/orderrouter");

app.use("/api/users", userRoutes); 
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// 4. STATIC FILES
app.use("/images", express.static(path.join(__dirname, "public/images")));
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); 

// 4. START SERVER
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is up and running on port ${PORT}`);
});