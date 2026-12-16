const router = require("express").Router();
const controller = require("../controllers/userController");
const { protect } = require("../middleware/auth");
router.get("/profile", protect, controller.getProfile);
router.put("/profile", protect, controller.updateProfile);
router.get("/borrowed-books", protect, controller.getBorrowedBooks);
module.exports = router;
