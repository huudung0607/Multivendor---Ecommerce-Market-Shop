const router = require("express").Router();
const usersController = require("../../controllers/admin/users.controller");
const uploadMiddleware = require("../../middlewares/upload.middleware");

router.get("/", usersController.users);
router.post("/", uploadMiddleware.parseForm, usersController.create);
router.patch("/:id/status/:status", usersController.changeStatus);
router.delete("/:id", usersController.delete);

module.exports = router;
