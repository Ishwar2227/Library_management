const express = require("express");

const { getBooks, getBookById, createBook, getSellerBooks } = require("../controllers/bookController");
const { protect, requireVerifiedSeller } = require("../middleware/authMiddleware");
const { uploadBookImage } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", getBooks);
router.get("/mine", protect, requireVerifiedSeller, getSellerBooks);
router.get("/:id", getBookById);
router.post("/", protect, requireVerifiedSeller, uploadBookImage.single("image"), createBook);

module.exports = router;
