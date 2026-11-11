const router = require("express").Router();
const bannersController = require("../../controllers/admin/banners.controller");

router.get("/", bannersController.banners);

module.exports = router;