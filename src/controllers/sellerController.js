const SellerVerification = require("../models/SellerVerification");
const Book = require("../models/Book");
const Rating = require("../models/Rating");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const applyForVerification = asyncHandler(async (req, res) => {
  const { method, notes, whatsappNumber } = req.body;

  if (!["email", "id_card"].includes(method)) {
    return res.status(400).json({ success: false, message: "Invalid verification method." });
  }

  if (method === "id_card" && !req.file) {
    return res.status(400).json({ success: false, message: "Please upload your college ID card." });
  }

  const existingPending = await SellerVerification.findOne({
    user: req.user._id,
    status: "pending"
  });

  if (existingPending) {
    return res.status(400).json({ success: false, message: "You already have a pending verification request." });
  }

  await SellerVerification.create({
    user: req.user._id,
    method,
    notes,
    idCardImage: req.file ? `/uploads/verifications/${req.file.filename}` : ""
  });

  await User.findByIdAndUpdate(req.user._id, {
    whatsappNumber: whatsappNumber || req.user.whatsappNumber
  });

  res.status(201).json({
    success: true,
    message: "Verification request submitted. An admin will review it soon."
  });
});

const getSellerDashboard = asyncHandler(async (req, res) => {
  const [books, verifications, ratings] = await Promise.all([
    Book.find({ seller: req.user._id }).sort({ createdAt: -1 }),
    SellerVerification.find({ user: req.user._id }).sort({ createdAt: -1 }),
    Rating.find({ seller: req.user._id }).populate("buyer", "name").populate("book", "title").sort({ createdAt: -1 })
  ]);

  const averageRating = ratings.length
    ? Number((ratings.reduce((sum, item) => sum + item.score, 0) / ratings.length).toFixed(1))
    : 0;

  res.json({
    success: true,
    stats: {
      totalBooks: books.length,
      averageRating,
      totalRatings: ratings.length
    },
    books,
    verifications,
    ratings
  });
});

module.exports = {
  applyForVerification,
  getSellerDashboard
};
