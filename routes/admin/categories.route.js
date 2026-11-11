const router = require("express").Router();
const categoriesController = require("../../controllers/admin/categories.controller");

router.get("/", categoriesController.categories);

module.exports = router;