const User = require("../models/User");
const Borrow = require("../models/Borrow");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");

exports.getProfile = asyncHandler(async (req, res) => {
  const { _id, fullName, email, phoneNumber, role, createdAt } = req.user;
  success(res, "Profile retrieved successfully.", { id: _id, fullName, email, phoneNumber, role, createdAt });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.fullName !== undefined) updates.fullName = req.body.fullName;
  if (req.body.phoneNumber !== undefined) updates.phoneNumber = req.body.phoneNumber;
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  success(res, "Profile updated successfully.", {
    id: user._id, fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber, role: user.role
  });
});

exports.getBorrowedBooks = asyncHandler(async (req, res) => {
  const records = await Borrow.find({ user: req.user._id }).populate("book").sort({ borrowDate: -1 });
  success(res, "Borrowed books retrieved successfully.", records);
});
