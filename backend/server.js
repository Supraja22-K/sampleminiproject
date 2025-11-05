const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const roadmapRoutes = require("./routes/roadmap");

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/roadmapdb")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.log("❌ MongoDB error:", err));

// Routes
app.use("/api/roadmap", roadmapRoutes);

// Start Server
app.listen(5000, () => console.log("✅ Server running on 5000"));
