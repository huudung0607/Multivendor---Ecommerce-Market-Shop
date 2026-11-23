const router = require("express").Router();
const reviewsController = require("../../controllers/admin/reviews.controller");

router.get("/", reviewsController.reviews);
router.patch("/:id/status", reviewsController.toggleStatus);

module.exports = router;
