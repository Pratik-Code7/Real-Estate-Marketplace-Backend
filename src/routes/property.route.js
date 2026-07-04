const router = require("express").Router();
const propertyController = require("../controllors/property.controller");
const { authOwner } = require("../middleware/auth.middleware");
router.post("/add", authOwner, propertyController.add);
router.get("/list", authOwner, propertyController.display);
router.delete("/delete/:id", authOwner, propertyController.delete);
module.exports = router;
