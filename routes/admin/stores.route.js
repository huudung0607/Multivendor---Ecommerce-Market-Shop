const router = require("express").Router();
const storesController = require("../../controllers/admin/stores.controller");
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get("/", storesController.stores);
router.patch("/:id/status/:status", storesController.changeStatus);
router.patch("/:id/commission", uploadMiddleware.parseForm, storesController.changeCommission);

module.exports = router;
