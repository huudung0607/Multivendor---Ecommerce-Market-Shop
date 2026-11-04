const router = require("express").Router();
const sellerRegisterController = require("../../controllers/client/seller-register.controller")
router.get('/', sellerRegisterController.sellerRegister);

module.exports = router;
