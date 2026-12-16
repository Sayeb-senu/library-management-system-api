const AppError = require("../utils/AppError");

exports.notFound = (req, res, next) =>
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));

exports.globalErrorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong.";
  if (err.name === "CastError") { statusCode = 400; message = "Invalid MongoDB ID."; }
  if (err.code === 11000) { statusCode = 409; message = "Duplicate value already exists."; }
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((item) => item.message).join(", ");
  }
  if (["JsonWebTokenError", "TokenExpiredError"].includes(err.name)) {
    statusCode = 401; message = "Invalid or expired authentication token.";
  }
  if (process.env.NODE_ENV !== "production") console.error(err);
  res.status(statusCode).json({ success: false, message });
};
