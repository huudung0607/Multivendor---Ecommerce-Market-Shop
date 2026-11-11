const router = require("express").Router();
const ordersController = require("../../controllers/admin/orders.controller");

router.get("/", ordersController.orders);

module.exports = router;