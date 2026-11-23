const router = require("express").Router();
const sellerRegisterController = require("../../controllers/client/seller-register.controller")
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get('/', sellerRegisterController.sellerRegister);
router.post('/', uploadMiddleware.uploadMultiple("idImages", "sheepop/seller-ids", 2), sellerRegisterController.sellerRegisterPOST);

module.exports = router;
