const express = require("express");
const { searchProperties } = require("../controllers/listing.controller");

const router = express.Router();

router.get("/search", searchProperties);

module.exports = router;
