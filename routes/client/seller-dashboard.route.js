const router = require("express").Router();
const sellerDashboardController = require("../../controllers/client/seller-dashboard.controller")
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get('/', sellerDashboardController.sellerDashboard);
router.post('/product', uploadMiddleware.uploadMultiple("images", "sheepop/products", 8), sellerDashboardController.productCreate);
router.patch('/product/:id/visibility', sellerDashboardController.productVisibility);
router.delete('/product/:id', sellerDashboardController.productDelete);
router.patch('/order/:id/status/:status', sellerDashboardController.orderChangeStatus);

module.exports = router;
