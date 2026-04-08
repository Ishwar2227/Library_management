const Book = require("../models/Book");
const Rating = require("../models/Rating");
const asyncHandler = require("../utils/asyncHandler");

const buildFilters = (query) => {
  const filters = {};

  if (query.search) {
    filters.title = { $regex: query.search, $options: "i" };
  }

  if (query.branch) {
    filters.branch = query.branch;
  }

  if (query.semester) {
    filters.semester = Number(query.semester);
  }

  if (query.minPrice || query.maxPrice) {
    filters.price = {};
    if (query.minPrice) filters.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filters.price.$lte = Number(query.maxPrice);
  }

  return filters;
};

const getBooks = asyncHandler(async (req, res) => {
  const filters = buildFilters(req.query);

  const books = await Book.find(filters)
    .populate("seller", "name email whatsappNumber branch")
    .sort({ createdAt: -1 })
    .lean();

  const sellerIds = books.map((book) => book.seller?._id).filter(Boolean);
  const ratingSummary = await Rating.aggregate([
    { $match: { seller: { $in: sellerIds } } },
    {
      $group: {
        _id: "$seller",
        averageRating: { $avg: "$score" },
        totalRatings: { $sum: 1 }
      }
    }
  ]);

  const ratingMap = ratingSummary.reduce((acc, item) => {
    acc[item._id.toString()] = {
      averageRating: Number(item.averageRating.toFixed(1)),
      totalRatings: item.totalRatings
    };
    return acc;
  }, {});

  const payload = books.map((book) => ({
    ...book,
    sellerRating: ratingMap[book.seller?._id?.toString()] || { averageRating: 0, totalRatings: 0 }
  }));

  res.json({ success: true, books: payload });
});

const getBookById = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id).populate("seller", "name email whatsappNumber branch");
  if (!book) {
    return res.status(404).json({ success: false, message: "Book not found." });
  }

  const ratingSummary = await Rating.aggregate([
    { $match: { seller: book.seller._id } },
    {
      $group: {
        _id: "$seller",
        averageRating: { $avg: "$score" },
        totalRatings: { $sum: 1 }
      }
    }
  ]);

  const sellerRating = ratingSummary[0]
    ? {
        averageRating: Number(ratingSummary[0].averageRating.toFixed(1)),
        totalRatings: ratingSummary[0].totalRatings
      }
    : { averageRating: 0, totalRatings: 0 };

  const reviews = await Rating.find({ book: book._id })
    .populate("buyer", "name")
    .sort({ createdAt: -1 });

  res.json({ success: true, book, sellerRating, reviews });
});

const createBook = asyncHandler(async (req, res) => {
  const { title, author, branch, semester, price, condition, description } = req.body;

  if (!title || !branch || !semester || !price || !condition) {
    return res.status(400).json({ success: false, message: "Please fill all required book fields." });
  }

  const book = await Book.create({
    title,
    author,
    branch,
    semester: Number(semester),
    price: Number(price),
    condition,
    description,
    seller: req.user._id,
    image: req.file ? `/uploads/books/${req.file.filename}` : ""
  });

  const populatedBook = await Book.findById(book._id).populate("seller", "name email whatsappNumber branch");

  res.status(201).json({
    success: true,
    message: "Book listed successfully.",
    book: populatedBook
  });
});

const getSellerBooks = asyncHandler(async (req, res) => {
  const books = await Book.find({ seller: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, books });
});

module.exports = {
  getBooks,
  getBookById,
  createBook,
  getSellerBooks
};
