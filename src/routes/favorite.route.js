const express = require("express");
const router = express.Router();
const { isLoggedIn } = require("../middleware/auth.middleware");
const favoriteController = require("../controllers/favorite.controller");

router.post("/add", isLoggedIn, favoriteController.add);
router.get("/list", isLoggedIn, favoriteController.dis);
router.delete("/delete/:id", isLoggedIn, favoriteController.del);
router.get("/check/:propertyId", isLoggedIn, favoriteController.checkFavorite);
router.delete("/remove/:propertyId", isLoggedIn, favoriteController.removeByProperty);
router.get("/total-likes", isLoggedIn, favoriteController.getTotalLikes);

module.exports = router;
