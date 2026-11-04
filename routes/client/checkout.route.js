const router = require("express").Router();
const checkoutController = require("../../controllers/client/checkout.controller")
router.get('/', checkoutController.checkout);

module.exports = router;