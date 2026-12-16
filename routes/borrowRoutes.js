const router = require("express").Router();
const controller = require("../controllers/borrowController");
const { protect } = require("../middleware/auth");

router.post("/", protect, controller.borrowBook);
router.put("/:id/return", protect, controller.returnBook);

module.exports = router;
