const express = require("express");

const { getVerificationRequests, updateVerificationStatus, getAdminMetrics } = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/metrics", protect, authorize("admin"), getAdminMetrics);
router.get("/verifications", protect, authorize("admin"), getVerificationRequests);
router.patch("/verifications/:id", protect, authorize("admin"), updateVerificationStatus);

module.exports = router;
