const router = require("express").Router();
const categoriesController = require("../../controllers/admin/categories.controller");
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get("/", categoriesController.categories);
router.post("/", uploadMiddleware.uploadSingle("image", "sheepop/categories"), categoriesController.save);
router.patch("/:id/active", categoriesController.toggleActive);
router.delete("/:id", categoriesController.delete);

module.exports = router;
