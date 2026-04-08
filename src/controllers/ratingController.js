const Rating = require("../models/Rating");
const Book = require("../models/Book");
const asyncHandler = require("../utils/asyncHandler");

const upsertRating = asyncHandler(async (req, res) => {
  const { bookId, score, review } = req.body;

  if (!bookId || !score) {
    return res.status(400).json({ success: false, message: "Book and rating score are required." });
  }

  const book = await Book.findById(bookId).populate("seller");
  if (!book) {
    return res.status(404).json({ success: false, message: "Book not found." });
  }

  if (book.seller._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ success: false, message: "You cannot rate your own listing." });
  }

  const rating = await Rating.findOneAndUpdate(
    {
      book: bookId,
      buyer: req.user._id,
      seller: book.seller._id
    },
    {
      score: Number(score),
      review: review || ""
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true
    }
  );

  res.json({
    success: true,
    message: "Rating submitted successfully.",
    rating
  });
});

module.exports = {
  upsertRating
};
