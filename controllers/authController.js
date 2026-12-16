const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { success } = require("../utils/apiResponse");

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, {
  expiresIn: process.env.JWT_EXPIRES_IN || "7d"
});

exports.register = asyncHandler(async (req, res, next) => {
  const { fullName, email, password, phoneNumber } = req.body;
  if (!fullName || !email || !password) return next(new AppError("Full name, email and password are required.", 400));
  if (await User.findOne({ email: email.toLowerCase() })) return next(new AppError("Email is already registered.", 409));
  const user = await User.create({ fullName, email, password, phoneNumber });
  success(res, "User registered successfully.", {
    token: signToken(user._id),
    user: { id: user._id, fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber, role: user.role }
  }, 201);
});

exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) return next(new AppError("Email and password are required.", 400));
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) return next(new AppError("Invalid email or password.", 401));
  success(res, "Login successful.", {
    token: signToken(user._id),
    user: { id: user._id, fullName: user.fullName, email: user.email, phoneNumber: user.phoneNumber, role: user.role }
  });
});
