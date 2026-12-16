const mongoose = require("mongoose");
const Book = require("../models/Book");
const Borrow = require("../models/Borrow");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");

exports.createBook = asyncHandler(async (req, res) => {
  const book = await Book.create({ ...req.body, createdBy: req.user._id });
  success(res, "Book created successfully.", book, 201);
});

exports.getBooks = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const filter = {};
  if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
  if (req.query.category) filter.category = { $regex: `^${req.query.category}$`, $options: "i" };
  const [books, total] = await Promise.all([
    Book.find(filter).populate("createdBy", "fullName email")
      .sort({ createdAt: req.query.sort === "oldest" ? 1 : -1 })
      .skip((page - 1) * limit).limit(limit),
    Book.countDocuments(filter)
  ]);
  success(res, "Books retrieved successfully.", {
    books, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
  });
});

exports.getBook = asyncHandler(async (req, res, next) => {
  const book = await Book.findById(req.params.id).populate("createdBy", "fullName email");
  if (!book) return next(new AppError("Book not found.", 404));
  success(res, "Book retrieved successfully.", book);
});

exports.updateBook = asyncHandler(async (req, res, next) => {
  const book = await Book.findById(req.params.id);
  if (!book) return next(new AppError("Book not found.", 404));
  const owner = book.createdBy.toString() === req.user._id.toString();
  if (!owner && req.user.role !== "Admin") return next(new AppError("Only the book owner or Admin can update it.", 403));
  ["title", "author", "category", "isbn", "publishedYear", "description", "availableCopies"].forEach((key) => {
    if (req.body[key] !== undefined) book[key] = req.body[key];
  });
  await book.save();
  success(res, "Book updated successfully.", book);
});

exports.deleteBook = asyncHandler(async (req, res, next) => {
  const book = await Book.findById(req.params.id);
  if (!book) return next(new AppError("Book not found.", 404));
  const owner = book.createdBy.toString() === req.user._id.toString();
  if (!owner && req.user.role !== "Admin") return next(new AppError("Only the book owner or Admin can delete it.", 403));
  if (await Borrow.exists({ book: book._id, status: "Borrowed" })) {
    return next(new AppError("Cannot delete a book with active borrow records.", 409));
  }
  await book.deleteOne();
  success(res, "Book deleted successfully.", {});
});
