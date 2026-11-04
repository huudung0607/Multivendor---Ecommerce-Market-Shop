const router = require("express").Router();
const productsListController = require("../../controllers/client/products-list.controller")
router.get('/', productsListController.productsList);

module.exports = router;
