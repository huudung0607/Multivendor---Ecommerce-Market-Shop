const router = require("express").Router();
const sellerApplicationsController = require("../../controllers/admin/seller-applications.controller");
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get("/", sellerApplicationsController.sellerApplications);
router.patch("/:id/approve", sellerApplicationsController.approve);
router.patch("/:id/reject", uploadMiddleware.parseForm, sellerApplicationsController.reject);

module.exports = router;
