const express = require("express");

const { applyForVerification, getSellerDashboard } = require("../controllers/sellerController");
const { protect } = require("../middleware/authMiddleware");
const { uploadVerificationImage } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/dashboard", protect, getSellerDashboard);
router.post("/verify", protect, uploadVerificationImage.single("idCardImage"), applyForVerification);

module.exports = router;
