const router = require("express").Router();
const vouchersController = require("../../controllers/admin/vouchers.controller");

router.get("/", vouchersController.vouchers);

module.exports = router;