const router = require("express").Router();
const loginController = require("../../controllers/admin/login.controller");

router.get("/", loginController.login);

module.exports = router;