const router = require("express").Router();
const productController = require("../../controllers/client/product.controller")
router.get('/:slug', productController.product);

module.exports = router;
