const router = require("express").Router();
const storeController = require("../../controllers/client/store.controller")
router.get('/:slug', storeController.store);

module.exports = router;
