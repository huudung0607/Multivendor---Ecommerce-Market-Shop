const router = require("express").Router();
const checkoutController = require("../../controllers/client/checkout.controller")

router.get('/', checkoutController.checkout);
router.post('/', checkoutController.checkoutPost);
router.post('/zalopay', checkoutController.zalopayCreate);
router.post('/vnpay', checkoutController.vnpayCreate);

module.exports = router;
