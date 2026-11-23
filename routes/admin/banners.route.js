const router = require("express").Router();
const bannersController = require("../../controllers/admin/banners.controller");
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get("/", bannersController.banners);
router.post("/", uploadMiddleware.uploadSingle("image", "sheepop/banners"), bannersController.save);
router.patch("/:id/active", bannersController.toggleActive);
router.delete("/:id", bannersController.delete);

module.exports = router;
