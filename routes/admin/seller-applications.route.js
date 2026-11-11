const router = require("express").Router();
const sellerApplicationsController = require("../../controllers/admin/seller-applications.controller");

router.get("/", sellerApplicationsController.sellerApplications);

module.exports = router;