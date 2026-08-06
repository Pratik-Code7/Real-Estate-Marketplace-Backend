const express = require("express");
const { searchProperties, getAllProperties } = require("../controllers/listing.controller");

const router = express.Router();

router.get("/search", searchProperties);
router.get("/all", getAllProperties);

module.exports = router;
