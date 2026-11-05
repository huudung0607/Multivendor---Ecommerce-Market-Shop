const router = require("express").Router();
const accountController = require("../../controllers/client/account.controller")

router.get('/', accountController.account);
router.get('/logout', accountController.logOut);
module.exports = router;