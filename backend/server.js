
import "dotenv/config";

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";

// Route imports
import productRoutes from "./routes/productRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

import adminRoutes from "./routes/adminRoutes.js";
import adminProductRoutes from "./routes/adminProductRoutes.js";
import adminOrderRoutes from "./routes/adminOrderRoutes.js";
import adminCustomerRoutes from "./routes/adminCustomerRoutes.js";
import customRequestRoutes from "./routes/customRequestRoutes.js";

const app = express();

// ================= MIDDLEWARE =================

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

// ================= CUSTOMER AND PUBLIC ROUTES =================

app.use("/api/products", productRoutes);

app.use("/api/upload", uploadRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/orders", orderRoutes);

// CUSTOMER + ADMIN CUSTOM JEWELLERY REQUEST ROUTES
app.use("/api/custom-requests", customRequestRoutes);

// ================= PROTECTED ADMIN ROUTES =================

app.use("/api/admin", adminRoutes);

app.use("/api/admin/products", adminProductRoutes);

app.use("/api/admin/orders", adminOrderRoutes);

app.use("/api/admin/customers", adminCustomerRoutes);

// ================= ROOT API =================

app.get("/", (req, res) => {
  res.status(200).send("Welcome to JewelCraft API!");
});

// ================= HEALTH CHECK API =================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "JewelCraft backend is running successfully!",
    database: "Connected",
    currency: "INR",
    symbol: "₹",
  });
});

// ================= SERVER CONFIGURATION =================

const PORT = process.env.PORT || 5000;

// ================= CONNECT DATABASE AND START SERVER =================

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`JewelCraft server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
