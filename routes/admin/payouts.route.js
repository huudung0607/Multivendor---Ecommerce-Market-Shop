const router = require("express").Router();
const payoutsController = require("../../controllers/admin/payouts.controller");

router.get("/", payoutsController.payouts);

module.exports = router;