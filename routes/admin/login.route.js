const router = require("express").Router();
const loginController = require("../../controllers/admin/login.controller");
const loginValidate = require("../../validates/admin/login.validate");

router.get("/", loginController.login);

router.post("/", loginValidate.loginPost, loginController.loginPost);

router.get("/signup", loginController.signUp);

router.post("/signup", loginValidate.signupPost, loginController.signUpPost);

module.exports = router;