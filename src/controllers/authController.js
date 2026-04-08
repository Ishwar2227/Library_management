const bcrypt = require("bcryptjs");

const User = require("../models/User");
const SellerVerification = require("../models/SellerVerification");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const { isCollegeEmail, getCollegeEmailSuffix } = require("../utils/validators");

const buildAuthResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isSellerVerified: user.isSellerVerified,
  sellerVerificationMethod: user.sellerVerificationMethod,
  whatsappNumber: user.whatsappNumber,
  phoneNumber: user.phoneNumber,
  branch: user.branch
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, whatsappNumber, branch } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Name, email, and password are required." });
  }

  if (!isCollegeEmail(email)) {
    return res.status(400).json({
      success: false,
      message: `Please register with your college email (${getCollegeEmailSuffix()}).`
    });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(400).json({ success: false, message: "User already exists." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const normalizedEmail = email.toLowerCase();
  const isAdmin = adminEmail && normalizedEmail === adminEmail;

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role: isAdmin ? "admin" : "buyer",
    isSellerVerified: isAdmin,
    sellerVerificationMethod: isAdmin ? "email" : null,
    whatsappNumber,
    branch
  });

  res.status(201).json({
    success: true,
    message: "Registration successful.",
    token: generateToken(user._id),
    user: buildAuthResponse(user)
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(400).json({ success: false, message: "Invalid credentials." });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: "Invalid credentials." });
  }

  res.json({
    success: true,
    message: "Login successful.",
    token: generateToken(user._id),
    user: buildAuthResponse(user)
  });
});

const getProfile = asyncHandler(async (req, res) => {
  const pendingVerification = await SellerVerification.findOne({
    user: req.user._id,
    status: "pending"
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    user: {
      ...buildAuthResponse(req.user),
      hasPendingVerification: Boolean(pendingVerification)
    }
  });
});

module.exports = {
  register,
  login,
  getProfile
};
