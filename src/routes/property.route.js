const router = require("express").Router();
const propertyController = require("../controllers/property.controller");
const { authOwner, authAdmin } = require("../middleware/auth.middleware");
router.post("/add", authOwner, propertyController.add);
router.post("/admin/add", authAdmin, propertyController.add); // Admin-specific route
router.get("/list", propertyController.dis); // Remove authOwner to allow public access
router.get("/myProperty", authOwner, propertyController.myProperty);
router.get("/active-count", authOwner, propertyController.getActiveListings);
router.get("/total-count", authOwner, propertyController.getTotalProperties);
router.get("/total-views", authOwner, propertyController.getTotalViews);
router.delete("/delete/:id", authOwner, propertyController.del);
router.get("/locations", propertyController.getLocations);
router.get("/:id", propertyController.getPropertyById);
router.get("/:id/view", propertyController.getPropertyByIdWithoutIncrement);
module.exports = router;
