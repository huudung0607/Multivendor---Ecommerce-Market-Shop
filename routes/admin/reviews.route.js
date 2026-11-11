const router = require("express").Router();
const reviewsController = require("../../controllers/admin/reviews.controller");

router.get("/", reviewsController.reviews);

module.exports = router;