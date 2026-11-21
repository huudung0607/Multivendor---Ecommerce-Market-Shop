const router = require("express").Router();
const loginController = require("../../controllers/client/login.controller");
const loginValidate = require("../../validates/client/login.validate");

router.get('/', loginController.login);
router.post('/', loginValidate.loginPost, loginController.loginPOST);
router.post('/register', loginValidate.signupPost, loginController.registerPOST);
module.exports = router;
