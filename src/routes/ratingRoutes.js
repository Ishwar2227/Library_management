const express = require("express");

const { upsertRating } = require("../controllers/ratingController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, upsertRating);

module.exports = router;
