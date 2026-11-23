const router = require("express").Router();
const cartController = require("../../controllers/client/cart.controller")

router.get('/', cartController.cart);
router.post('/add', cartController.add);
router.patch('/item/:itemId', cartController.updateQuantity);
router.delete('/item/:itemId', cartController.remove);
router.post('/voucher', cartController.checkVoucher);

module.exports = router;
