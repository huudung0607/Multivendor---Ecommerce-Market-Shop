const router = require("express").Router();
const loginController = require("../../controllers/client/login.controller");

router.get('/', loginController.login);
router.post('/', loginController.loginPOST);
router.post('/register', loginController.registerPOST);
module.exports = router;
