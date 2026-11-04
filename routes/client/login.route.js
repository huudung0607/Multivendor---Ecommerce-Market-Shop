const router = require("express").Router();
const loginController = require("../../controllers/client/login.controller")
router.get('/', loginController.login);

module.exports = router;
