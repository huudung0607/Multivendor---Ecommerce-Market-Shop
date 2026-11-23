const router = require("express").Router();
const vouchersController = require("../../controllers/admin/vouchers.controller");
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get("/", vouchersController.vouchers);
router.post("/", uploadMiddleware.parseForm, vouchersController.save);
router.patch("/:id/active", vouchersController.toggleActive);
router.delete("/:id", vouchersController.delete);

module.exports = router;
