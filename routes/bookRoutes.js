const router = require("express").Router();
const controller = require("../controllers/bookController");
const { protect } = require("../middleware/auth");

router.get("/", controller.getBooks);
router.get("/:id", controller.getBook);
router.post("/", protect, controller.createBook);
router.put("/:id", protect, controller.updateBook);
router.delete("/:id", protect, controller.deleteBook);

module.exports = router;
