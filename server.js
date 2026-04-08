require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");

const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const bookRoutes = require("./src/routes/bookRoutes");
const sellerRoutes = require("./src/routes/sellerRoutes");
const adminRoutes = require("./src/routes/adminRoutes");
const ratingRoutes = require("./src/routes/ratingRoutes");
const { notFound, errorHandler } = require("./src/middleware/errorMiddleware");
const ensureUploadDirs = require("./src/utils/ensureUploadDirs");

const app = express();
const PORT = process.env.PORT || 5000;

ensureUploadDirs();
connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Marketplace API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ratings", ratingRoutes);

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }

  const pageMap = {
    "/": "index.html",
    "/login": "login.html",
    "/register": "register.html",
    "/seller": "seller.html",
    "/admin": "admin.html",
    "/book": "book.html"
  };

  const target = pageMap[req.path];
  if (target) {
    return res.sendFile(path.join(__dirname, "public", target));
  }

  return res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
