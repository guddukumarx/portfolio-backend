const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");

dotenv.config();

const app = express();

// ===== Middlewares =====
app.use(cors());
app.use(express.json());
app.use(mongoSanitize());
app.use(xss());

// ===== Routes =====
const contactRoutes = require("./routes/contact.routes");
app.use("/api/contact", contactRoutes);

// ===== Health Check =====
app.get("/", (req, res) => {
  res.send("🚀 Portfolio backend is running");
});

// ===== Database + Server =====
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(process.env.PORT, () =>
      console.log(`✅ Server running on port ${process.env.PORT}`),
    );
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
  });
