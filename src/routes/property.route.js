const router = require("express").Router();
const propertyController = require("../controllers/property.controller");
const { authOwner } = require("../middleware/auth.middleware");
router.post("/add", authOwner, propertyController.add);
router.get("/list", authOwner, propertyController.dis);
router.delete("/delete/:id", authOwner, propertyController.del);
router.get("/:id", propertyController.getPropertyById);
module.exports = router;
