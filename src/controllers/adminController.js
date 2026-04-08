const SellerVerification = require("../models/SellerVerification");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const getVerificationRequests = asyncHandler(async (req, res) => {
  const requests = await SellerVerification.find()
    .populate("user", "name email branch whatsappNumber role isSellerVerified")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

const updateVerificationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status value." });
  }

  const request = await SellerVerification.findById(req.params.id).populate("user");
  if (!request) {
    return res.status(404).json({ success: false, message: "Verification request not found." });
  }

  request.status = status;
  request.reviewedBy = req.user._id;
  await request.save();

  if (status === "approved") {
    request.user.role = "seller";
    request.user.isSellerVerified = true;
    request.user.sellerVerificationMethod = request.method;
  } else {
    request.user.isSellerVerified = false;
  }

  await request.user.save();

  res.json({
    success: true,
    message: `Verification request ${status}.`
  });
});

const getAdminMetrics = asyncHandler(async (req, res) => {
  const [users, sellers, pendingRequests] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "seller", isSellerVerified: true }),
    SellerVerification.countDocuments({ status: "pending" })
  ]);

  res.json({
    success: true,
    metrics: { users, sellers, pendingRequests }
  });
});

module.exports = {
  getVerificationRequests,
  updateVerificationStatus,
  getAdminMetrics
};
