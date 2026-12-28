
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL
].filter(Boolean);

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("CORS: origin not allowed"));
  }
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Employee Management API is running"
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err);

  if (err.message && err.message.startsWith("CORS:")) {
    return res.status(403).json({
      message: err.message
    });
  }

  res.status(err.status || 500).json({
    message: err.message || "Server error"
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Atlas connected");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Employee API listening on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
