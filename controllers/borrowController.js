const mongoose = require("mongoose");
const Book = require("../models/Book");
const Borrow = require("../models/Borrow");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");

exports.borrowBook = asyncHandler(async (req, res, next) => {
  const { bookId } = req.body;
  if (!mongoose.isValidObjectId(bookId)) return next(new AppError("Invalid book ID.", 400));
  // Atomic decrement prevents multiple users taking the final copy concurrently.
  const book = await Book.findOneAndUpdate(
    { _id: bookId, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 } },
    { new: true }
  );
  if (!book) return next(new AppError("Book not found or no copies are available.", 409));
  try {
    const record = await Borrow.create({ user: req.user._id, book: book._id });
    success(res, "Book borrowed successfully.", record, 201);
  } catch (error) {
    await Book.updateOne({ _id: book._id }, { $inc: { availableCopies: 1 } });
    throw error;
  }
});

exports.returnBook = asyncHandler(async (req, res, next) => {
  const record = await Borrow.findById(req.params.id);
  if (!record) return next(new AppError("Borrow record not found.", 404));
  if (record.user.toString() !== req.user._id.toString() && req.user.role !== "Admin") {
    return next(new AppError("You are not allowed to return this record.", 403));
  }
  if (record.status === "Returned") return next(new AppError("This book has already been returned.", 409));
  const book = await Book.findById(record.book);
  if (!book) return next(new AppError("Associated book no longer exists.", 404));
  record.status = "Returned";
  record.returnDate = new Date();
  await record.save();
  book.availableCopies += 1;
  await book.save();
  success(res, "Book returned successfully.", record);
});
