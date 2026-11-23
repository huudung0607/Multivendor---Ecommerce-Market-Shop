const router = require("express").Router();
const productsController = require("../../controllers/admin/products.controller");

router.get("/", productsController.products);
router.patch("/:id/status/:status", productsController.changeStatus);
router.delete("/:id", productsController.delete);

module.exports = router;
