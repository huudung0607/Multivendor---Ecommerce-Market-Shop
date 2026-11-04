const router = require("express").Router();
const sellerDashboardController = require("../../controllers/client/seller-dashboard.controller")
router.get('/', sellerDashboardController.sellerDashboard);

module.exports = router;
