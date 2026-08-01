const express = require("express");
const router = express.Router();
const { authOwner } = require("../middleware/auth.middleware");
const favoriteController = require("../controllers/favorite.controller");
router.post("/add", authOwner, favoriteController.add);
router.get("/list", authOwner, favoriteController.dis);
router.delete("/delete/:id", authOwner, favoriteController.del);
module.exports = router;
