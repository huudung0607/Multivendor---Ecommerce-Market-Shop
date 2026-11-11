const router = require("express").Router();
const storesController = require("../../controllers/admin/stores.controller");

router.get("/", storesController.stores);

module.exports = router;