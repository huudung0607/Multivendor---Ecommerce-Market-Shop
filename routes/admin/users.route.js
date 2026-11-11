const router = require("express").Router();
const usersController = require("../../controllers/admin/users.controller");

router.get("/", usersController.users);

module.exports = router;